import { PaymentService } from "@/features/payments/service";
import { ProjectService } from "@/features/projects/service";
import { PaymentListView } from "@/features/payments/components/payment-list-view";
import { PaymentDTO } from "@/features/payments/types";
import { ProjectDTO } from "@/features/projects/types";

export const dynamic = "force-dynamic";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId } = await searchParams;

  let payments: PaymentDTO[] = [];
  let projects: ProjectDTO[] = [];

  try {
    [payments, projects] = await Promise.all([
      PaymentService.listPayments({ projectId }),
      ProjectService.listProjects({ includeArchived: false }),
    ]);
  } catch (error) {
    console.error("Failed to load payments page:", error);
  }

  return (
    <section className="space-y-6">
      <div className="page-heading">
        <p className="eyebrow">FINANCES</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Payment Ledger & Invoices
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Log client advance retainers, milestone settlements, and track collected revenue.
        </p>
      </div>

      <PaymentListView
        initialPayments={payments}
        projects={projects}
        initialProjectId={projectId}
      />
    </section>
  );
}
