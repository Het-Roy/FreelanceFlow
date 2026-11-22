import { connectDB } from "@/lib/db/connection";
import { Deliverable, Project } from "@/models";
import {
  deliverableSchema,
  updateDeliverableSchema,
  DeliverableInput,
  UpdateDeliverableInput,
} from "./validation";
import { DeliverableDTO } from "./types";

export class DeliverableService {
  static async listDeliverables(params?: {
    projectId?: string;
    status?: string;
    search?: string;
  }): Promise<DeliverableDTO[]> {
    await connectDB();

    const query: Record<string, unknown> = {};

    if (params?.projectId) {
      query.projectId = params.projectId;
    }

    if (params?.status && params.status !== "ALL") {
      query.status = params.status;
    }

    if (params?.search && params.search.trim() !== "") {
      const searchRegex = new RegExp(params.search.trim(), "i");
      query.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const deliverables = await Deliverable.find(query)
      .populate("projectId", "title")
      .sort({ createdAt: -1 })
      .lean();

    return deliverables.map((del) => ({
      _id: del._id.toString(),
      title: del.title,
      description: del.description || "",
      projectId: del.projectId
        ? typeof del.projectId === "object" && "_id" in (del.projectId as object)
          ? String((del.projectId as unknown as Record<string, unknown>)._id)
          : String(del.projectId)
        : "",
      projectTitle:
        del.projectId && typeof del.projectId === "object" && "title" in (del.projectId as object)
          ? String((del.projectId as unknown as Record<string, unknown>).title || "")
          : undefined,
      submissionDate: del.submissionDate ? del.submissionDate.toISOString() : null,
      status: del.status,
      fileUrl: del.fileUrl || "",
      fileName: del.fileName || "",
      fileSize: del.fileSize || 0,
      history: (del.history || []).map((h) => ({
        status: h.status,
        note: h.note || "",
        updatedAt: h.updatedAt ? h.updatedAt.toISOString() : new Date().toISOString(),
      })),
      createdAt: del.createdAt ? del.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: del.updatedAt ? del.updatedAt.toISOString() : new Date().toISOString(),
    }));
  }

  static async getDeliverableById(id: string): Promise<DeliverableDTO | null> {
    await connectDB();

    const del = await Deliverable.findById(id).populate("projectId", "title").lean();
    if (!del) return null;

    return {
      _id: del._id.toString(),
      title: del.title,
      description: del.description || "",
      projectId: del.projectId
        ? typeof del.projectId === "object" && "_id" in (del.projectId as object)
          ? String((del.projectId as unknown as Record<string, unknown>)._id)
          : String(del.projectId)
        : "",
      projectTitle:
        del.projectId && typeof del.projectId === "object" && "title" in (del.projectId as object)
          ? String((del.projectId as unknown as Record<string, unknown>).title || "")
          : undefined,
      submissionDate: del.submissionDate ? del.submissionDate.toISOString() : null,
      status: del.status,
      fileUrl: del.fileUrl || "",
      fileName: del.fileName || "",
      fileSize: del.fileSize || 0,
      history: (del.history || []).map((h) => ({
        status: h.status,
        note: h.note || "",
        updatedAt: h.updatedAt ? h.updatedAt.toISOString() : new Date().toISOString(),
      })),
      createdAt: del.createdAt ? del.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: del.updatedAt ? del.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  static async createDeliverable(input: DeliverableInput): Promise<DeliverableDTO> {
    const validated = deliverableSchema.parse(input);
    await connectDB();

    const project = await Project.findById(validated.projectId);
    if (!project) {
      throw new Error("Associated project does not exist");
    }

    const initialHistory = [
      {
        status: validated.status,
        note: validated.statusNote || "Deliverable initialized",
        updatedAt: new Date(),
      },
    ];

    const deliverable = await Deliverable.create({
      title: validated.title,
      description: validated.description,
      projectId: validated.projectId,
      submissionDate: validated.submissionDate ? new Date(validated.submissionDate) : null,
      status: validated.status,
      fileUrl: validated.fileUrl,
      fileName: validated.fileName,
      fileSize: validated.fileSize,
      history: initialHistory,
    });

    const populated = await DeliverableService.getDeliverableById(deliverable._id.toString());
    if (!populated) throw new Error("Could not retrieve created deliverable");
    return populated;
  }

  static async updateDeliverable(
    id: string,
    input: UpdateDeliverableInput
  ): Promise<DeliverableDTO | null> {
    const validated = updateDeliverableSchema.parse(input);
    await connectDB();

    const existing = await Deliverable.findById(id);
    if (!existing) return null;

    if (validated.title !== undefined) existing.title = validated.title;
    if (validated.description !== undefined) existing.description = validated.description;
    if (validated.submissionDate !== undefined) {
      existing.submissionDate = validated.submissionDate ? new Date(validated.submissionDate) : null;
    }
    if (validated.fileUrl !== undefined) existing.fileUrl = validated.fileUrl;
    if (validated.fileName !== undefined) existing.fileName = validated.fileName;
    if (validated.fileSize !== undefined) existing.fileSize = validated.fileSize;

    // Track status transitions in history
    if (validated.status && validated.status !== existing.status) {
      existing.status = validated.status;
      existing.history.push({
        status: validated.status,
        note: validated.statusNote || `Status updated to ${validated.status}`,
        updatedAt: new Date(),
      });
    }

    await existing.save();
    return DeliverableService.getDeliverableById(id);
  }

  static async deleteDeliverable(id: string): Promise<boolean> {
    await connectDB();
    const result = await Deliverable.findByIdAndDelete(id);
    return Boolean(result);
  }
}

