"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentDTO } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { PaymentFormModal } from "./payment-form-modal";
import { deletePaymentAction } from "../actions";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { Search, Plus, Trash2 } from "lucide-react";

export interface PaymentListViewProps {
  initialPayments: PaymentDTO[];
  projects: ProjectDTO[];
  initialProjectId?: string;
}

export function PaymentListView({
  initialPayments,
  projects,
  initialProjectId,
}: PaymentListViewProps) {
  const router = useRouter();
  const [payments] = useState<PaymentDTO[]>(initialPayments);
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>(initialProjectId || "ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedMethod, setSelectedMethod] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDelete = async (pay: PaymentDTO) => {
    if (confirm(`Delete payment of ${formatCurrency(pay.amount)}?`)) {
      await deletePaymentAction(pay._id, pay.projectId);
      router.refresh();
    }
  };

  const filtered = payments.filter((pay) => {
    if (selectedProject !== "ALL" && pay.projectId !== selectedProject) return false;
    if (selectedStatus !== "ALL" && pay.paymentStatus !== selectedStatus) return false;
    if (selectedMethod !== "ALL" && pay.paymentMethod !== selectedMethod) return false;
    if (search.trim()) {
      const term = search.toLowerCase();
      const proj = pay.projectTitle?.toLowerCase() || "";
      const client = pay.clientName?.toLowerCase() || "";
      const desc = pay.description?.toLowerCase() || "";
      return proj.includes(term) || client.includes(term) || desc.includes(term);
    }
    return true;
  });

  // Calculate stats from filtered items
  const totalSuccessful = filtered
    .filter((p) => p.paymentStatus === "Successful")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = filtered
    .filter((p) => p.paymentStatus === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border border-neutral-200 bg-white p-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 block">
            Collected Revenue (Successful)
          </span>
          <span className="text-2xl font-bold font-mono text-neutral-900 mt-1 block">
            {formatCurrency(totalSuccessful)}
          </span>
        </div>

        <div className="border border-neutral-200 bg-white p-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 block">
            Pending Collections
          </span>
          <span className="text-2xl font-bold font-mono text-neutral-700 mt-1 block">
            {formatCurrency(totalPending)}
          </span>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by project, client, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            />
          </div>

          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Methods</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="UPI">UPI</option>
            <option value="Credit Card">Credit Card</option>
            <option value="PayPal">PayPal</option>
            <option value="Cash">Cash</option>
          </select>
        </div>

        <Button
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Record Payment
        </Button>
      </div>

      {/* Main List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No payments recorded"
          description={
            search || selectedProject !== "ALL" || selectedStatus !== "ALL"
              ? "No payments match the active filters."
              : "Record client payments, milestone deposits, or retainer payouts."
          }
          actionLabel={search ? undefined : "Record Payment"}
          onAction={search ? undefined : () => setIsModalOpen(true)}
        />
      ) : (
        <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
          <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <div className="col-span-4">Project & Client</div>
            <div className="col-span-2">Date / Method</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-3 text-right">Amount</div>
            <div className="col-span-1 text-right">Action</div>
          </div>

          {filtered.map((pay) => (
            <div
              key={pay._id}
              className="grid grid-cols-12 px-4 py-3.5 items-center hover:bg-neutral-50/80 transition-colors text-xs text-neutral-900"
            >
              <div className="col-span-4 pr-2">
                <div className="font-semibold text-neutral-900">{pay.projectTitle}</div>
                <div className="text-[11px] text-neutral-500">{pay.clientName}</div>
                {pay.description && (
                  <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-1">
                    {pay.description}
                  </p>
                )}
              </div>

              <div className="col-span-2 text-neutral-600">
                <div>{formatDate(pay.paymentDate)}</div>
                <div className="text-[11px] text-neutral-400">
                  {pay.paymentMethod}
                  {pay.isAdvancePayment && " · Advance"}
                </div>
              </div>

              <div className="col-span-2">
                <Badge
                  variant={
                    pay.paymentStatus === "Successful"
                      ? "default"
                      : pay.paymentStatus === "Pending"
                      ? "outline"
                      : "subtle"
                  }
                >
                  {pay.paymentStatus}
                </Badge>
              </div>

              <div className="col-span-3 text-right font-mono font-semibold text-neutral-900">
                {formatCurrency(pay.amount)}
              </div>

              <div className="col-span-1 text-right">
                <button
                  onClick={() => handleDelete(pay)}
                  className="p-1 text-neutral-400 hover:text-neutral-900 transition-colors"
                  title="Delete payment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PaymentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projects={projects}
        preselectedProjectId={selectedProject !== "ALL" ? selectedProject : undefined}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}

