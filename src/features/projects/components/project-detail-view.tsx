"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProjectDTO } from "../types";
import { TaskDTO } from "@/features/tasks/types";
import { DeliverableDTO } from "@/features/deliverables/types";
import { PaymentDTO } from "@/features/payments/types";
import { ClientDTO } from "@/features/clients/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ProjectProgressBar } from "./project-progress-bar";
import { ProjectFormModal } from "./project-form-modal";
import { TaskFormModal } from "@/features/tasks/components/task-form-modal";
import { DeliverableFormModal } from "@/features/deliverables/components/deliverable-form-modal";
import { PaymentFormModal } from "@/features/payments/components/payment-form-modal";
import { deleteOrArchiveProjectAction } from "../actions";
import { updateTaskAction } from "@/features/tasks/actions";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { ArrowLeft, Edit2, Archive, Trash2, Plus, CheckCircle2, Circle } from "lucide-react";

export interface ProjectDetailViewProps {
  project: ProjectDTO;
  tasks: TaskDTO[];
  deliverables: DeliverableDTO[];
  payments: PaymentDTO[];
  clients: ClientDTO[];
}

export function ProjectDetailView({
  project,
  tasks,
  deliverables,
  payments,
  clients,
}: ProjectDetailViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"tasks" | "deliverables" | "payments">("tasks");
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<"archive" | "delete">("archive");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const clientInfo =
    typeof project.clientId === "object" && project.clientId
      ? (project.clientId as ClientDTO)
      : null;

  const handleArchiveOrDelete = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const res = await deleteOrArchiveProjectAction(project._id, confirmMode);
      if (res.success) {
        if (confirmMode === "delete" && !res.isArchived) {
          router.push("/projects");
        } else {
          setStatusMessage(res.message);
          setIsConfirmOpen(false);
          router.refresh();
        }
      } else {
        setStatusMessage(res.error || "Action failed");
        setIsConfirmOpen(false);
      }
    } catch {
      setStatusMessage("Unexpected error");
      setIsConfirmOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskStatus = async (task: TaskDTO) => {
    const nextStatus = task.status === "Completed" ? "In Progress" : "Completed";
    await updateTaskAction(task._id, { status: nextStatus }, project._id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Projects
        </Link>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditProjectOpen(true)}
            className="gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Project
          </Button>

          {!project.isArchived ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setConfirmMode("archive");
                setIsConfirmOpen(true);
              }}
              className="gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              Archive
            </Button>
          ) : (
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                setConfirmMode("delete");
                setIsConfirmOpen(true);
              }}
              className="gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Permanently
            </Button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-neutral-100 border border-neutral-300 text-xs text-neutral-900 font-mono">
          {statusMessage}
        </div>
      )}

      {/* Project Overview Card */}
      <div className="border border-neutral-200 bg-white">
        <div className="p-5 border-b border-neutral-100 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight text-neutral-900">
                {project.title}
              </h1>
              <Badge variant="outline">{project.status}</Badge>
              <Badge variant="subtle">{project.priority} Priority</Badge>
              {project.isArchived && <Badge variant="dark">Archived</Badge>}
            </div>

            {clientInfo && (
              <p className="text-xs text-neutral-500 mt-1">
                Client:{" "}
                <Link
                  href={`/clients/${clientInfo._id}`}
                  className="font-medium text-neutral-900 underline underline-offset-2"
                >
                  {clientInfo.name}
                </Link>
                {clientInfo.company ? ` (${clientInfo.company})` : ""}
              </p>
            )}
          </div>

          <div className="flex gap-6 text-right">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 block">
                Total Budget
              </span>
              <span className="text-lg font-bold font-mono text-neutral-900">
                {formatCurrency(project.budget)}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 block">
                Received
              </span>
              <span className="text-lg font-bold font-mono text-neutral-900">
                {formatCurrency(project.receivedRevenue || 0)}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 block">
                Outstanding Balance
              </span>
              <span className="text-lg font-bold font-mono text-neutral-900">
                {formatCurrency(project.outstandingBalance || 0)}
              </span>
              {project.isOverpaid && (
                <span className="block text-[10px] text-neutral-500">
                  (Overpaid)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Progress & Details Strip */}
        <div className="p-5 space-y-4">
          <div>
            <ProjectProgressBar progress={project.progress || 0} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs pt-2 border-t border-neutral-100">
            <div>
              <span className="text-neutral-400 block">Start Date</span>
              <span className="text-neutral-800">{formatDate(project.startDate)}</span>
            </div>
            <div>
              <span className="text-neutral-400 block">Deadline</span>
              <span className="text-neutral-800">{formatDate(project.deadline)}</span>
            </div>
            <div>
              <span className="text-neutral-400 block">Tasks Completed</span>
              <span className="text-neutral-800">
                {project.completedTasks || 0} of {project.totalTasks || 0}
              </span>
            </div>
            <div>
              <span className="text-neutral-400 block">Deliverables</span>
              <span className="text-neutral-800">{deliverables.length} submitted</span>
            </div>
          </div>

          {project.description && (
            <div className="pt-2 border-t border-neutral-100 text-xs">
              <span className="text-neutral-400 block mb-1">Description</span>
              <p className="text-neutral-700 whitespace-pre-wrap">{project.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Tabs navigation for Tasks, Deliverables, Payments */}
      <div className="space-y-4">
        <div className="flex border-b border-neutral-200 gap-6 text-xs font-medium">
          <button
            onClick={() => setActiveTab("tasks")}
            className={`pb-2.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === "tasks"
                ? "border-neutral-900 text-neutral-900 font-semibold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Tasks & Milestones ({tasks.length})
          </button>
          <button
            onClick={() => setActiveTab("deliverables")}
            className={`pb-2.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === "deliverables"
                ? "border-neutral-900 text-neutral-900 font-semibold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Deliverables ({deliverables.length})
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`pb-2.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === "payments"
                ? "border-neutral-900 text-neutral-900 font-semibold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Payments & Invoices ({payments.length})
          </button>
        </div>

        {/* Tab 1: Tasks */}
        {activeTab === "tasks" && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-neutral-500">
                Manage actionable milestones and task checklists.
              </span>
              <Button
                size="sm"
                onClick={() => setIsTaskModalOpen(true)}
                className="gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Task
              </Button>
            </div>

            {tasks.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-center text-xs text-neutral-500 bg-white">
                No tasks created yet for this project.
              </div>
            ) : (
              <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
                {tasks.map((task) => (
                  <div
                    key={task._id}
                    className="p-3.5 flex items-center justify-between text-xs hover:bg-neutral-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleTaskStatus(task)}
                        className="text-neutral-500 hover:text-neutral-900 cursor-pointer"
                        title={task.status === "Completed" ? "Mark incomplete" : "Mark completed"}
                      >
                        {task.status === "Completed" ? (
                          <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                        ) : (
                          <Circle className="w-4 h-4 text-neutral-400" />
                        )}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-medium ${
                              task.status === "Completed"
                                ? "line-through text-neutral-400"
                                : "text-neutral-900"
                            }`}
                          >
                            {task.title}
                          </span>
                          {task.isMilestone && <Badge variant="dark">Milestone</Badge>}
                          {task.isOverdue && (
                            <Badge variant="default" className="text-[10px]">
                              Overdue
                            </Badge>
                          )}
                        </div>
                        {task.description && (
                          <p className="text-[11px] text-neutral-500 mt-0.5">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <Badge variant="outline">{task.status}</Badge>
                      <span className="text-[11px] text-neutral-500">
                        {formatDate(task.deadline)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Deliverables */}
        {activeTab === "deliverables" && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-neutral-500">
                Track submitted client deliverables, assets, and revision cycles.
              </span>
              <Button
                size="sm"
                onClick={() => setIsDeliverableModalOpen(true)}
                className="gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Deliverable
              </Button>
            </div>

            {deliverables.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-center text-xs text-neutral-500 bg-white">
                No deliverables recorded for this project.
              </div>
            ) : (
              <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
                {deliverables.map((del) => (
                  <div key={del._id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-neutral-900">{del.title}</span>
                          <Badge variant="outline">{del.status}</Badge>
                        </div>
                        {del.description && (
                          <p className="text-neutral-600 mt-1">{del.description}</p>
                        )}
                      </div>
                      <span className="text-[11px] text-neutral-500">
                        {formatDate(del.submissionDate || del.createdAt)}
                      </span>
                    </div>

                    {del.fileUrl && (
                      <div className="pt-2">
                        <a
                          href={del.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-neutral-900 underline underline-offset-2 hover:text-neutral-600"
                        >
                          Attachment: {del.fileName || "View Attached Asset"}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Payments */}
        {activeTab === "payments" && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-neutral-500">
                Project transaction history, advances, and settled invoices.
              </span>
              <Button
                size="sm"
                onClick={() => setIsPaymentModalOpen(true)}
                className="gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Record Payment
              </Button>
            </div>

            {payments.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-center text-xs text-neutral-500 bg-white">
                No payments recorded yet for this project.
              </div>
            ) : (
              <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
                <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <div className="col-span-4">Date / Note</div>
                  <div className="col-span-3">Method</div>
                  <div className="col-span-2">Status</div>
                  <div className="col-span-3 text-right">Amount</div>
                </div>

                {payments.map((pay) => (
                  <div
                    key={pay._id}
                    className="grid grid-cols-12 px-4 py-3 items-center text-xs text-neutral-900"
                  >
                    <div className="col-span-4">
                      <div className="font-medium text-neutral-900">
                        {formatDate(pay.paymentDate)}
                      </div>
                      {pay.description && (
                        <div className="text-[11px] text-neutral-500">{pay.description}</div>
                      )}
                    </div>

                    <div className="col-span-3 text-neutral-600">
                      {pay.paymentMethod}
                      {pay.isAdvancePayment && (
                        <span className="text-[10px] text-neutral-400 block">(Advance)</span>
                      )}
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

                    <div className="col-span-3 text-right font-mono font-medium text-neutral-900">
                      {formatCurrency(pay.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ProjectFormModal
        isOpen={isEditProjectOpen}
        onClose={() => setIsEditProjectOpen(false)}
        project={project}
        clients={clients}
        onSuccess={() => router.refresh()}
      />

      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        preselectedProjectId={project._id}
        projects={[project]}
        onSuccess={() => router.refresh()}
      />

      <DeliverableFormModal
        isOpen={isDeliverableModalOpen}
        onClose={() => setIsDeliverableModalOpen(false)}
        preselectedProjectId={project._id}
        projects={[project]}
        onSuccess={() => router.refresh()}
      />

      <PaymentFormModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        preselectedProjectId={project._id}
        projects={[project]}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleArchiveOrDelete}
        title={confirmMode === "delete" ? "Permanently Delete Project?" : "Archive Project?"}
        description={
          confirmMode === "delete"
            ? "Permanent deletion will remove this project if it has no associated records. If it contains tasks, payments, or deliverables, it will be safely archived instead."
            : "Archiving removes this project from active listings while preserving all associated tasks and payment history."
        }
        confirmLabel={confirmMode === "delete" ? "Delete Permanently" : "Archive Project"}
        isLoading={loading}
      />
    </div>
  );
}

