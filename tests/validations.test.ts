import { describe, it, expect } from "vitest";
import { clientSchema } from "@/features/clients/validation";
import { projectSchema } from "@/features/projects/validation";
import { taskSchema } from "@/features/tasks/validation";
import { deliverableSchema } from "@/features/deliverables/validation";
import { paymentSchema } from "@/features/payments/validation";

const validHexId = "507f1f77bcf86cd799439011";

describe("Zod Validation Schemas", () => {
  describe("Client Schema", () => {
    it("accepts valid client information", () => {
      const data = {
        name: "Acme Client",
        email: "contact@acme.com",
        phone: "+1 555-0100",
        company: "Acme Corp",
      };
      const result = clientSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("rejects invalid email formats", () => {
      const result = clientSchema.safeParse({
        name: "John",
        email: "not-an-email",
      });
      expect(result.success).toBe(false);
    });

    it("rejects names shorter than 2 characters", () => {
      const result = clientSchema.safeParse({
        name: "A",
        email: "valid@email.com",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Project Schema", () => {
    it("accepts valid project payload", () => {
      const data = {
        title: "Client Redesign",
        clientId: validHexId,
        budget: 50000,
        status: "In Progress",
        priority: "High",
      };
      const result = projectSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("rejects negative budgets", () => {
      const result = projectSchema.safeParse({
        title: "Invalid Budget",
        clientId: validHexId,
        budget: -500,
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid client ObjectIds", () => {
      const result = projectSchema.safeParse({
        title: "Invalid Client Id",
        clientId: "123-not-hex",
        budget: 1000,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Task Schema", () => {
    it("accepts valid task with milestone flag", () => {
      const result = taskSchema.safeParse({
        title: "Database schema migration",
        projectId: validHexId,
        isMilestone: true,
        priority: "High",
        status: "To Do",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid status", () => {
      const result = taskSchema.safeParse({
        title: "Invalid Status",
        projectId: validHexId,
        status: "Archived", // Invalid for task
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Deliverable Schema", () => {
    it("accepts valid deliverable input", () => {
      const result = deliverableSchema.safeParse({
        title: "Beta APK Bundle",
        projectId: validHexId,
        status: "Submitted",
        fileUrl: "https://example.com/build.apk",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Payment Schema", () => {
    it("accepts valid payment recording", () => {
      const result = paymentSchema.safeParse({
        projectId: validHexId,
        amount: 25000,
        paymentDate: "2026-11-21",
        paymentMethod: "Bank Transfer",
        paymentStatus: "Successful",
        isAdvancePayment: true,
      });
      expect(result.success).toBe(true);
    });

    it("rejects zero or negative payments", () => {
      const result = paymentSchema.safeParse({
        projectId: validHexId,
        amount: 0,
        paymentDate: "2026-11-21",
        paymentMethod: "Bank Transfer",
        paymentStatus: "Successful",
      });
      expect(result.success).toBe(false);
    });
  });
});

