import { connectDB } from "@/lib/db/connection";
import { Project, Task, Payment, Deliverable, Client } from "@/models";
import {
  projectSchema,
  updateProjectSchema,
  ProjectInput,
  UpdateProjectInput,
} from "./validation";
import { ProjectDTO } from "./types";
import {
  calculateProjectFinancials,
  calculateProjectProgress,
} from "@/lib/utils/calculations";

export class ProjectService {
  static async listProjects(params?: {
    clientId?: string;
    status?: string;
    priority?: string;
    search?: string;
    includeArchived?: boolean;
    sortBy?: "deadline" | "createdAt" | "budget" | "title";
    sortOrder?: "asc" | "desc";
  }): Promise<ProjectDTO[]> {
    await connectDB();

    const query: Record<string, unknown> = {};

    if (!params?.includeArchived) {
      query.isArchived = { $ne: true };
    }

    if (params?.clientId) {
      query.clientId = params.clientId;
    }

    if (params?.status && params.status !== "ALL") {
      query.status = params.status;
    }

    if (params?.priority && params.priority !== "ALL") {
      query.priority = params.priority;
    }

    if (params?.search && params.search.trim() !== "") {
      const searchRegex = new RegExp(params.search.trim(), "i");
      query.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const sortField = params?.sortBy || "createdAt";
    const sortDir = params?.sortOrder === "asc" ? 1 : -1;

    const projects = await Project.find(query)
      .populate("clientId", "name email company")
      .sort({ [sortField]: sortDir })
      .lean();

    const projectIds = projects.map((p) => p._id);

    const [tasks, payments, deliverables] = await Promise.all([
      Task.find({ projectId: { $in: projectIds } }).lean(),
      Payment.find({ projectId: { $in: projectIds } }).lean(),
      Deliverable.find({ projectId: { $in: projectIds } }).lean(),
    ]);

    return projects.map((project) => {
      const projectTasks = tasks.filter(
        (t) => t.projectId.toString() === project._id.toString()
      );
      const projectPayments = payments.filter(
        (p) => p.projectId.toString() === project._id.toString()
      );
      const projectDeliverables = deliverables.filter(
        (d) => d.projectId.toString() === project._id.toString()
      );

      const progress = calculateProjectProgress(
        projectTasks.map((t) => ({ status: t.status }))
      );

      const financials = calculateProjectFinancials(
        project.budget,
        projectPayments.map((p) => ({
          amount: p.amount,
          paymentStatus: p.paymentStatus,
        }))
      );

      return {
        _id: project._id.toString(),
        title: project.title,
        description: project.description || "",
        clientId: project.clientId
          ? typeof project.clientId === "object" && "_id" in (project.clientId as object)
            ? {
                _id: String((project.clientId as unknown as Record<string, unknown>)._id),
                name: String((project.clientId as unknown as Record<string, unknown>).name || "Unknown Client"),
                email: String((project.clientId as unknown as Record<string, unknown>).email || ""),
                company: String((project.clientId as unknown as Record<string, unknown>).company || ""),
                isArchived: false,
                createdAt: "",
                updatedAt: "",
              }
            : String(project.clientId)
          : "",
        budget: project.budget,
        startDate: project.startDate ? project.startDate.toISOString() : null,
        deadline: project.deadline ? project.deadline.toISOString() : null,
        priority: project.priority,
        status: project.status,
        isArchived: Boolean(project.isArchived),
        createdAt: project.createdAt ? project.createdAt.toISOString() : new Date().toISOString(),
        updatedAt: project.updatedAt ? project.updatedAt.toISOString() : new Date().toISOString(),
        progress,
        receivedRevenue: financials.receivedRevenue,
        outstandingBalance: financials.outstandingBalance,
        isOverpaid: financials.isOverpaid,
        totalTasks: projectTasks.length,
        completedTasks: projectTasks.filter((t) => t.status === "Completed").length,
        deliverableCount: projectDeliverables.length,
      };
    });
  }

  static async getProjectById(id: string): Promise<ProjectDTO | null> {
    await connectDB();

    const project = await Project.findById(id)
      .populate("clientId", "name email phone company address")
      .lean();

    if (!project) return null;

    const [tasks, payments, deliverables] = await Promise.all([
      Task.find({ projectId: project._id }).lean(),
      Payment.find({ projectId: project._id }).lean(),
      Deliverable.find({ projectId: project._id }).lean(),
    ]);

    const progress = calculateProjectProgress(
      tasks.map((t) => ({ status: t.status }))
    );

    const financials = calculateProjectFinancials(
      project.budget,
      payments.map((p) => ({
        amount: p.amount,
        paymentStatus: p.paymentStatus,
      }))
    );

    return {
      _id: project._id.toString(),
      title: project.title,
      description: project.description || "",
      clientId: project.clientId
        ? {
            _id: String((project.clientId as unknown as Record<string, unknown>)._id),
            name: String((project.clientId as unknown as Record<string, unknown>).name || "Unknown Client"),
            email: String((project.clientId as unknown as Record<string, unknown>).email || ""),
            company: String((project.clientId as unknown as Record<string, unknown>).company || ""),
            phone: String((project.clientId as unknown as Record<string, unknown>).phone || ""),
            address: String((project.clientId as unknown as Record<string, unknown>).address || ""),
            isArchived: false,
            createdAt: "",
            updatedAt: "",
          }
        : "",
      budget: project.budget,
      startDate: project.startDate ? project.startDate.toISOString() : null,
      deadline: project.deadline ? project.deadline.toISOString() : null,
      priority: project.priority,
      status: project.status,
      isArchived: Boolean(project.isArchived),
      createdAt: project.createdAt ? project.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: project.updatedAt ? project.updatedAt.toISOString() : new Date().toISOString(),
      progress,
      receivedRevenue: financials.receivedRevenue,
      outstandingBalance: financials.outstandingBalance,
      isOverpaid: financials.isOverpaid,
      totalTasks: tasks.length,
      completedTasks: tasks.filter((t) => t.status === "Completed").length,
      deliverableCount: deliverables.length,
    };
  }

  static async createProject(input: ProjectInput): Promise<ProjectDTO> {
    const validated = projectSchema.parse(input);
    await connectDB();

    // Verify client exists
    const client = await Client.findById(validated.clientId);
    if (!client) {
      throw new Error("Specified client does not exist");
    }

    const created = await Project.create({
      ...validated,
      startDate: validated.startDate ? new Date(validated.startDate) : undefined,
      deadline: validated.deadline ? new Date(validated.deadline) : undefined,
      isArchived: false,
    });

    const createdId = created._id.toString();
    const projectWithDetails = await ProjectService.getProjectById(createdId);
    if (!projectWithDetails) {
      throw new Error("Failed to retrieve created project");
    }
    return projectWithDetails;
  }

  static async updateProject(id: string, input: UpdateProjectInput): Promise<ProjectDTO | null> {
    const validated = updateProjectSchema.parse(input);
    await connectDB();

    const updatePayload: Record<string, unknown> = { ...validated };
    if (validated.startDate !== undefined) {
      updatePayload.startDate = validated.startDate ? new Date(validated.startDate) : null;
    }
    if (validated.deadline !== undefined) {
      updatePayload.deadline = validated.deadline ? new Date(validated.deadline) : null;
    }

    const updated = await Project.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!updated) return null;

    return ProjectService.getProjectById(id);
  }

  static async deleteOrArchiveProject(
    id: string,
    mode: "archive" | "delete" = "archive"
  ): Promise<{ success: true; message: string; isArchived?: boolean }> {
    await connectDB();

    const project = await Project.findById(id);
    if (!project) {
      throw new Error("Project not found");
    }

    const [paymentCount, taskCount, deliverableCount] = await Promise.all([
      Payment.countDocuments({ projectId: id }),
      Task.countDocuments({ projectId: id }),
      Deliverable.countDocuments({ projectId: id }),
    ]);

    const hasLinkedRecords = paymentCount > 0 || taskCount > 0 || deliverableCount > 0;

    if (hasLinkedRecords && mode === "delete") {
      project.isArchived = true;
      await project.save();
      return {
        success: true,
        message: `Project has historical records (${paymentCount} payments, ${taskCount} tasks, ${deliverableCount} deliverables). Safely archived instead of deleting.`,
        isArchived: true,
      };
    }

    if (mode === "archive" || hasLinkedRecords) {
      project.isArchived = true;
      await project.save();
      return {
        success: true,
        message: "Project archived successfully.",
        isArchived: true,
      };
    }

    await Project.findByIdAndDelete(id);
    return {
      success: true,
      message: "Project deleted permanently.",
      isArchived: false,
    };
  }
}

