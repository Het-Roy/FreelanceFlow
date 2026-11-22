import { describe, it, expect } from "vitest";
import { calculateProjectFinancials, calculateProjectProgress } from "@/lib/utils/calculations";

describe("Entity Relationships & Business Logic Integration", () => {
  it("computes complete client-project relationship financial balances", () => {
    // Client has 2 projects
    const project1Budget = 200000;
    const project1Payments = [
      { amount: 100000, paymentStatus: "Successful" as const },
      { amount: 50000, paymentStatus: "Pending" as const }, // pending does not count
    ];

    const project2Budget = 150000;
    const project2Payments = [
      { amount: 150000, paymentStatus: "Successful" as const },
    ];

    const p1 = calculateProjectFinancials(project1Budget, project1Payments);
    const p2 = calculateProjectFinancials(project2Budget, project2Payments);

    expect(p1.receivedRevenue).toBe(100000);
    expect(p1.outstandingBalance).toBe(100000);

    expect(p2.receivedRevenue).toBe(150000);
    expect(p2.outstandingBalance).toBe(0);

    const totalClientRevenue = p1.receivedRevenue + p2.receivedRevenue;
    expect(totalClientRevenue).toBe(250000);
  });

  it("computes project progress as tasks transition through completion states", () => {
    const taskList: { status: "To Do" | "In Progress" | "Completed" }[] = [
      { status: "To Do" },
      { status: "In Progress" },
      { status: "To Do" },
    ];

    // Initial: 0%
    expect(calculateProjectProgress(taskList)).toBe(0);

    // One task completed: 33%
    taskList[0].status = "Completed";
    expect(calculateProjectProgress(taskList)).toBe(33);

    // Two tasks completed: 67%
    taskList[1].status = "Completed";
    expect(calculateProjectProgress(taskList)).toBe(67);

    // All completed: 100%
    taskList[2].status = "Completed";
    expect(calculateProjectProgress(taskList)).toBe(100);
  });
});
