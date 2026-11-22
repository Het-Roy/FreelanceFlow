import { connectDB } from "@/lib/db/connection";
import { Payment, Project } from "@/models";
import { paymentSchema, updatePaymentSchema, PaymentInput, UpdatePaymentInput } from "./validation";
import { PaymentDTO } from "./types";

export class PaymentService {
  static async listPayments(params?: {
    projectId?: string;
    status?: string;
    method?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaymentDTO[]> {
    await connectDB();

    const query: Record<string, unknown> = {};

    if (params?.projectId) {
      query.projectId = params.projectId;
    }

    if (params?.status && params.status !== "ALL") {
      query.paymentStatus = params.status;
    }

    if (params?.method && params.method !== "ALL") {
      query.paymentMethod = params.method;
    }

    if (params?.startDate || params?.endDate) {
      const dateFilter: Record<string, unknown> = {};
      if (params.startDate) dateFilter.$gte = new Date(params.startDate);
      if (params.endDate) dateFilter.$lte = new Date(params.endDate);
      query.paymentDate = dateFilter;
    }

    const payments = await Payment.find(query)
      .populate({
        path: "projectId",
        select: "title clientId",
        populate: {
          path: "clientId",
          select: "name",
        },
      })
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean();

    return payments.map((payment) => {
      let projectTitle = "Unknown Project";
      let clientName = "Unknown Client";

      if (payment.projectId && typeof payment.projectId === "object") {
        const proj = payment.projectId as {
          _id: unknown;
          title?: string;
          clientId?: { name?: string };
        };
        projectTitle = proj.title || projectTitle;
        if (proj.clientId && typeof proj.clientId === "object") {
          clientName = proj.clientId.name || clientName;
        }
      }

      return {
        _id: payment._id.toString(),
        projectId:
          payment.projectId && typeof payment.projectId === "object" && "_id" in (payment.projectId as object)
            ? String((payment.projectId as unknown as Record<string, unknown>)._id)
            : String(payment.projectId),
        projectTitle,
        clientName,
        amount: payment.amount,
        paymentDate: payment.paymentDate ? payment.paymentDate.toISOString() : new Date().toISOString(),
        paymentMethod: payment.paymentMethod,
        paymentStatus: payment.paymentStatus,
        description: payment.description || "",
        isAdvancePayment: Boolean(payment.isAdvancePayment),
        createdAt: payment.createdAt ? payment.createdAt.toISOString() : new Date().toISOString(),
        updatedAt: payment.updatedAt ? payment.updatedAt.toISOString() : new Date().toISOString(),
      };
    });
  }

  static async getPaymentById(id: string): Promise<PaymentDTO | null> {
    await connectDB();

    const payment = await Payment.findById(id)
      .populate({
        path: "projectId",
        select: "title clientId",
        populate: {
          path: "clientId",
          select: "name",
        },
      })
      .lean();

    if (!payment) return null;

    let projectTitle = "Unknown Project";
    let clientName = "Unknown Client";

    if (payment.projectId && typeof payment.projectId === "object") {
      const proj = payment.projectId as {
        _id: unknown;
        title?: string;
        clientId?: { name?: string };
      };
      projectTitle = proj.title || projectTitle;
      if (proj.clientId && typeof proj.clientId === "object") {
        clientName = proj.clientId.name || clientName;
      }
    }

    return {
      _id: payment._id.toString(),
      projectId:
        payment.projectId && typeof payment.projectId === "object" && "_id" in (payment.projectId as object)
          ? String((payment.projectId as unknown as Record<string, unknown>)._id)
          : String(payment.projectId),
      projectTitle,
      clientName,
      amount: payment.amount,
      paymentDate: payment.paymentDate ? payment.paymentDate.toISOString() : new Date().toISOString(),
      paymentMethod: payment.paymentMethod,
      paymentStatus: payment.paymentStatus,
      description: payment.description || "",
      isAdvancePayment: Boolean(payment.isAdvancePayment),
      createdAt: payment.createdAt ? payment.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: payment.updatedAt ? payment.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  static async createPayment(input: PaymentInput): Promise<PaymentDTO> {
    const validated = paymentSchema.parse(input);
    await connectDB();

    const project = await Project.findById(validated.projectId);
    if (!project) {
      throw new Error("Associated project does not exist");
    }

    const created = await Payment.create({
      ...validated,
      paymentDate: new Date(validated.paymentDate),
    });

    const populated = await PaymentService.getPaymentById(created._id.toString());
    if (!populated) throw new Error("Could not retrieve created payment");
    return populated;
  }

  static async updatePayment(id: string, input: UpdatePaymentInput): Promise<PaymentDTO | null> {
    const validated = updatePaymentSchema.parse(input);
    await connectDB();

    const updatePayload: Record<string, unknown> = { ...validated };
    if (validated.paymentDate !== undefined) {
      updatePayload.paymentDate = new Date(validated.paymentDate);
    }

    const updated = await Payment.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return null;
    return PaymentService.getPaymentById(id);
  }

  static async deletePayment(id: string): Promise<boolean> {
    await connectDB();
    const result = await Payment.findByIdAndDelete(id);
    return Boolean(result);
  }
}

