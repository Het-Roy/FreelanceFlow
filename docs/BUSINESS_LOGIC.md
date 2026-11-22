# Business Logic & Rules — FreelanceFlow

This document outlines the domain rules, financial calculations, data safeguards, and status lifecycle implemented in **FreelanceFlow**.

---

## 1. Precision-Safe Financial Calculations

JavaScript native floating-point arithmetic is prone to rounding inaccuracies (e.g., `0.1 + 0.2 === 0.30000000000000004`). In a business management application, rounding errors in budgets or received payments degrade user trust.

To eliminate floating-point drift, FreelanceFlow uses integer minor-unit arithmetic in `src/lib/utils/calculations.ts`:

1. **Scale**: Currencies are scaled by `MINOR_UNIT_SCALE = 100` (representing cents or paise).
2. **Operations**:
   - `toMinorUnits(amount)` converts major currency (e.g., `₹1250.50` -> `125050`).
   - `addMoney(a, b)` adds integer minor values and un-scales back to standard units.
   - `subtractMoney(a, b)` subtracts integer minor values safely.

### Revenue Calculation Rules
- **Collected Revenue**: Defined **strictly** as the sum of payments where `paymentStatus === "Successful"` and `amount > 0`.
- **Pending Payments**: Never counted in collected revenue. They represent expected cashflow.
- **Failed Payments**: Excluded completely from revenue.
- **Negative Amounts**: Rejected at the Zod validation layer and Mongoose schema layer (`min: 0.01`).

### Outstanding Balance Formula
$$\text{Outstanding Balance} = \max(0, \text{Project Budget} - \text{Successful Payments})$$

If $\text{Successful Payments} > \text{Project Budget}$, an overpayment condition is triggered:
- `outstandingBalance` is set to `0`.
- `isOverpaid` is flagged as `true`.
- `overpaidAmount = Successful Payments - Budget`.
Overpayments are explicitly exposed to the user rather than showing a misleading negative balance.

---

## 2. Project Progress Calculation

Project completion percentage is calculated dynamically based on tasks:

$$\text{Progress} = \text{round}\left(\frac{\text{Completed Tasks}}{\text{Total Tasks}} \times 100\right)$$

### Rules:
- **Zero Tasks**: If a project has zero tasks, the function returns `0%` rather than throwing a division-by-zero (`NaN`) exception.
- **Automatic Sync**: Whenever a task is marked `Completed` (or reverted to `In Progress`), `revalidatePath` invalidates the project cache and recalculates the progress bar.

---

## 3. Overdue Task Detection

Overdue status is derived dynamically at query time rather than stored in the database:
1. If `task.status === "Completed"`, the task is **never overdue**, regardless of when the deadline occurred.
2. If `task.status !== "Completed"` and `task.deadline` is non-null:
   - If `new Date(task.deadline).getTime() < Date.now()`, the task is flagged `isOverdue = true`.

---

## 4. Client & Project Deletion Safeguards

Accidentally deleting a client must never delete historical invoices, payments, or completed deliverables.

### Safeguard Hierarchy (`ClientService.deleteOrArchiveClient`):
1. **Permanent Deletion Attempt**:
   - The service inspects `Project.countDocuments({ clientId })`.
   - If linked projects exist, the client is **automatically archived** (`isArchived: true`) rather than deleted, and a notification explains that records were preserved.
2. **Archiving**:
   - Archiving removes the client from active listings while preserving all associated projects, tasks, and payments in reports and audit trails.
