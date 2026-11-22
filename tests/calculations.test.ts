import { describe, it, expect } from "vitest";
import {
  toMinorUnits,
  toMajorUnits,
  addMoney,
  subtractMoney,
  calculateReceivedRevenue,
  calculateProjectFinancials,
  calculateProjectProgress,
  isTaskOverdue,
  TaskCalculationItem,
  PaymentCalculationItem,
} from "@/lib/utils/calculations";

describe("Financial Calculations (Precision-Safe Arithmetic)", () => {
  it("converts decimal currency amounts to minor units without floating-point errors", () => {
    expect(toMinorUnits(19.99)).toBe(1999);
    expect(toMinorUnits(100.05)).toBe(10005);
    expect(toMinorUnits(0.1 + 0.2)).toBe(30);
  });

  it("converts minor units back to major decimal currency units", () => {
    expect(toMajorUnits(1999)).toBe(19.99);
    expect(toMajorUnits(10005)).toBe(100.05);
  });

  it("adds monetary values accurately avoiding float quirks (0.1 + 0.2 = 0.3)", () => {
    const sum = addMoney(0.1, 0.2);
    expect(sum).toBe(0.3);
  });

  it("subtracts monetary values accurately", () => {
    const diff = subtractMoney(100, 33.33);
    expect(diff).toBe(66.67);
  });

  it("calculates received revenue solely from Successful payments", () => {
    const payments: PaymentCalculationItem[] = [
      { amount: 50000, paymentStatus: "Successful" },
      { amount: 20000, paymentStatus: "Pending" },
      { amount: 15000, paymentStatus: "Failed" },
      { amount: 25000, paymentStatus: "Successful" },
    ];
    const revenue = calculateReceivedRevenue(payments);
    expect(revenue).toBe(75000);
  });

  it("calculates outstanding balance as Budget minus Successful payments", () => {
    const payments: PaymentCalculationItem[] = [
      { amount: 40000, paymentStatus: "Successful" },
      { amount: 30000, paymentStatus: "Pending" },
    ];
    const financials = calculateProjectFinancials(100000, payments);
    expect(financials.budget).toBe(100000);
    expect(financials.receivedRevenue).toBe(40000);
    expect(financials.outstandingBalance).toBe(60000);
    expect(financials.isOverpaid).toBe(false);
  });

  it("handles overpayments explicitly instead of negative misleading balances", () => {
    const payments: PaymentCalculationItem[] = [
      { amount: 120000, paymentStatus: "Successful" },
    ];
    const financials = calculateProjectFinancials(100000, payments);
    expect(financials.receivedRevenue).toBe(120000);
    expect(financials.outstandingBalance).toBe(0);
    expect(financials.isOverpaid).toBe(true);
    expect(financials.overpaidAmount).toBe(20000);
  });
});

describe("Project Progress Calculations", () => {
  it("handles empty tasks safely without division-by-zero", () => {
    expect(calculateProjectProgress([])).toBe(0);
  });

  it("computes progress as percentage of completed tasks", () => {
    const tasks: TaskCalculationItem[] = [
      { status: "Completed" },
      { status: "In Progress" },
      { status: "To Do" },
      { status: "Completed" },
    ];
    // 2 out of 4 = 50%
    expect(calculateProjectProgress(tasks)).toBe(50);
  });

  it("returns 100% when all tasks are completed", () => {
    const tasks: TaskCalculationItem[] = [
      { status: "Completed" },
      { status: "Completed" },
    ];
    expect(calculateProjectProgress(tasks)).toBe(100);
  });
});

describe("Overdue Status Logic", () => {
  it("identifies past deadline as overdue for incomplete tasks", () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    expect(isTaskOverdue(yesterday, "To Do")).toBe(true);
    expect(isTaskOverdue(yesterday, "In Progress")).toBe(true);
  });

  it("does not flag completed tasks as overdue even if deadline passed", () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    expect(isTaskOverdue(yesterday, "Completed")).toBe(false);
  });

  it("does not flag future deadlines as overdue", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    expect(isTaskOverdue(tomorrow, "To Do")).toBe(false);
  });

  it("handles null or undefined deadlines gracefully", () => {
    expect(isTaskOverdue(null, "To Do")).toBe(false);
    expect(isTaskOverdue(undefined, "To Do")).toBe(false);
  });
});

