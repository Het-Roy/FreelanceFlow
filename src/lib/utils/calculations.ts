/**
 * Precision-safe financial and project calculation utilities.
 * To avoid floating-point inaccuracies, money amounts can be stored or calculated
 * in integer minor units (e.g. cents/paise) or safely converted with exact 2-decimal scaling.
 */

export const MINOR_UNIT_SCALE = 100;

/**
 * Converts a standard decimal currency value (e.g. 1250.50) to integer minor units (e.g. 125050).
 */
export function toMinorUnits(amount: number): number {
  return Math.round((Number(amount) || 0) * MINOR_UNIT_SCALE);
}

/**
 * Converts minor units (e.g. 125050) back to standard decimal units (e.g. 1250.50).
 */
export function toMajorUnits(minorAmount: number): number {
  return (Math.round(minorAmount || 0) / MINOR_UNIT_SCALE);
}

/**
 * Precision addition of monetary values.
 */
export function addMoney(a: number, b: number): number {
  return toMajorUnits(toMinorUnits(a) + toMinorUnits(b));
}

/**
 * Precision subtraction of monetary values.
 */
export function subtractMoney(a: number, b: number): number {
  return toMajorUnits(toMinorUnits(a) - toMinorUnits(b));
}

export interface PaymentCalculationItem {
  amount: number;
  paymentStatus: "Successful" | "Pending" | "Failed";
}

/**
 * Calculates total successful revenue from a list of payment records.
 * Ignores Pending and Failed payments.
 */
export function calculateReceivedRevenue(payments: PaymentCalculationItem[]): number {
  const totalMinor = payments.reduce((acc, curr) => {
    if (curr.paymentStatus === "Successful" && curr.amount > 0) {
      return acc + toMinorUnits(curr.amount);
    }
    return acc;
  }, 0);
  return toMajorUnits(totalMinor);
}

/**
 * Calculates outstanding balance for a project.
 * Outstanding = Budget - Received Successful Revenue.
 * Overpayments are explicitly flagged and identified.
 */
export function calculateProjectFinancials(budget: number, payments: PaymentCalculationItem[]) {
  const safeBudget = Math.max(0, budget || 0);
  const receivedRevenue = calculateReceivedRevenue(payments);
  const rawBalance = subtractMoney(safeBudget, receivedRevenue);
  
  const isOverpaid = rawBalance < 0;
  const overpaidAmount = isOverpaid ? Math.abs(rawBalance) : 0;
  const outstandingBalance = isOverpaid ? 0 : rawBalance;

  return {
    budget: safeBudget,
    receivedRevenue,
    outstandingBalance,
    rawBalance,
    isOverpaid,
    overpaidAmount,
  };
}

export interface TaskCalculationItem {
  status: "To Do" | "In Progress" | "Completed";
  deadline?: string | Date | null;
  isMilestone?: boolean;
}

/**
 * Calculates project completion progress percentage based on completed tasks.
 * Avoids division-by-zero errors when there are 0 tasks (returns 0%).
 */
export function calculateProjectProgress(tasks: TaskCalculationItem[]): number {
  if (!tasks || tasks.length === 0) {
    return 0;
  }
  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  return Math.round((completedCount / tasks.length) * 100);
}

/**
 * Determines whether a task is overdue.
 * An item is overdue if it is not completed and the deadline is in the past.
 */
export function isTaskOverdue(deadline?: string | Date | null, status?: string): boolean {
  if (!deadline || status === "Completed") {
    return false;
  }
  const targetDate = new Date(deadline);
  if (isNaN(targetDate.getTime())) {
    return false;
  }
  // Compare by end-of-day or exact current timestamp
  const now = new Date();
  return targetDate.getTime() < now.getTime();
}

