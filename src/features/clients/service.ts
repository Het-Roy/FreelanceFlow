import { connectDB } from "@/lib/db/connection";
import { Client, Project, Payment } from "@/models";
import { clientSchema, updateClientSchema, ClientInput, UpdateClientInput } from "./validation";
import { ClientDTO } from "./types";
import { calculateReceivedRevenue } from "@/lib/utils/calculations";

export class ClientService {
  static async listClients(params?: {
    search?: string;
    includeArchived?: boolean;
  }): Promise<ClientDTO[]> {
    await connectDB();

    const query: Record<string, unknown> = {};

    if (!params?.includeArchived) {
      query.isArchived = { $ne: true };
    }

    if (params?.search && params.search.trim() !== "") {
      const searchRegex = new RegExp(params.search.trim(), "i");
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { company: searchRegex },
      ];
    }

    const clients = await Client.find(query).sort({ createdAt: -1 }).lean();

    // Enrich with project counts and billing summary
    const clientIds = clients.map((c) => c._id);
    const projects = await Project.find({
      clientId: { $in: clientIds },
      isArchived: { $ne: true },
    }).lean();

    const projectIds = projects.map((p) => p._id);
    const payments = await Payment.find({
      projectId: { $in: projectIds },
      paymentStatus: "Successful",
    }).lean();

    return clients.map((client) => {
      const clientProjects = projects.filter(
        (p) => p.clientId.toString() === client._id.toString()
      );
      const clientProjectIds = new Set(
        clientProjects.map((p) => p._id.toString())
      );
      const clientPayments = payments.filter((pay) =>
        clientProjectIds.has(pay.projectId.toString())
      );

      const totalBilled = clientProjects.reduce((sum, p) => sum + (p.budget || 0), 0);
      const totalReceived = calculateReceivedRevenue(
        clientPayments.map((pay) => ({
          amount: pay.amount,
          paymentStatus: pay.paymentStatus as "Successful",
        }))
      );

      return {
        _id: client._id.toString(),
        name: client.name,
        email: client.email,
        phone: client.phone || "",
        company: client.company || "",
        address: client.address || "",
        notes: client.notes || "",
        isArchived: Boolean(client.isArchived),
        createdAt: client.createdAt ? client.createdAt.toISOString() : new Date().toISOString(),
        updatedAt: client.updatedAt ? client.updatedAt.toISOString() : new Date().toISOString(),
        projectCount: clientProjects.length,
        totalBilled,
        totalReceived,
      };
    });
  }

  static async getClientById(id: string): Promise<ClientDTO | null> {
    await connectDB();

    const client = await Client.findById(id).lean();
    if (!client) return null;

    const projects = await Project.find({
      clientId: client._id,
      isArchived: { $ne: true },
    }).lean();

    const projectIds = projects.map((p) => p._id);
    const payments = await Payment.find({
      projectId: { $in: projectIds },
      paymentStatus: "Successful",
    }).lean();

    const totalBilled = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const totalReceived = calculateReceivedRevenue(
      payments.map((p) => ({
        amount: p.amount,
        paymentStatus: p.paymentStatus as "Successful",
      }))
    );

    return {
      _id: client._id.toString(),
      name: client.name,
      email: client.email,
      phone: client.phone || "",
      company: client.company || "",
      address: client.address || "",
      notes: client.notes || "",
      isArchived: Boolean(client.isArchived),
      createdAt: client.createdAt ? client.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: client.updatedAt ? client.updatedAt.toISOString() : new Date().toISOString(),
      projectCount: projects.length,
      totalBilled,
      totalReceived,
    };
  }

  static async createClient(input: ClientInput): Promise<ClientDTO> {
    const validated = clientSchema.parse(input);
    await connectDB();

    const newClient = await Client.create({
      ...validated,
      isArchived: false,
    });

    return {
      _id: newClient._id.toString(),
      name: newClient.name,
      email: newClient.email,
      phone: newClient.phone || "",
      company: newClient.company || "",
      address: newClient.address || "",
      notes: newClient.notes || "",
      isArchived: false,
      createdAt: newClient.createdAt.toISOString(),
      updatedAt: newClient.updatedAt.toISOString(),
      projectCount: 0,
      totalBilled: 0,
      totalReceived: 0,
    };
  }

  static async updateClient(id: string, input: UpdateClientInput): Promise<ClientDTO | null> {
    const validated = updateClientSchema.parse(input);
    await connectDB();

    const updated = await Client.findByIdAndUpdate(
      id,
      { $set: validated },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return null;

    return ClientService.getClientById(id);
  }

  static async deleteOrArchiveClient(
    id: string,
    mode: "archive" | "delete" = "archive"
  ): Promise<{ success: true; message: string; isArchived?: boolean }> {
    await connectDB();

    const client = await Client.findById(id);
    if (!client) {
      throw new Error("Client not found");
    }

    const linkedProjectsCount = await Project.countDocuments({ clientId: id });

    // Safety rule: if client has projects, archive rather than hard-delete to protect project & payment history
    if (linkedProjectsCount > 0 && mode === "delete") {
      client.isArchived = true;
      await client.save();
      return {
        success: true,
        message: `Client has ${linkedProjectsCount} associated projects. To protect historical project and payment records, this client was safely archived instead of deleted.`,
        isArchived: true,
      };
    }

    if (mode === "archive" || linkedProjectsCount > 0) {
      client.isArchived = true;
      await client.save();
      return {
        success: true,
        message: "Client archived successfully.",
        isArchived: true,
      };
    }

    await Client.findByIdAndDelete(id);
    return {
      success: true,
      message: "Client deleted permanently.",
      isArchived: false,
    };
  }
}

