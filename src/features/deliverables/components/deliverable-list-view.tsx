"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DeliverableDTO, DeliverableStatus } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { DeliverableFormModal } from "./deliverable-form-modal";
import { updateDeliverableAction, deleteDeliverableAction } from "../actions";
import { formatDate } from "@/lib/utils/formatters";
import { Search, Plus, ExternalLink, Trash2 } from "lucide-react";

export interface DeliverableListViewProps {
  initialDeliverables: DeliverableDTO[];
  projects: ProjectDTO[];
  initialProjectId?: string;
}

export function DeliverableListView({
  initialDeliverables,
  projects,
  initialProjectId,
}: DeliverableListViewProps) {
  const router = useRouter();
  const [deliverables] = useState<DeliverableDTO[]>(initialDeliverables);
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>(initialProjectId || "ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState<DeliverableDTO | null>(null);

  const handleStatusChange = async (
    deliverable: DeliverableDTO,
    newStatus: DeliverableStatus
  ) => {
    await updateDeliverableAction(
      deliverable._id,
      { status: newStatus, statusNote: `Status changed to ${newStatus}` },
      deliverable.projectId
    );
    router.refresh();
  };

  const handleDelete = async (del: DeliverableDTO) => {
    if (confirm(`Delete deliverable "${del.title}"?`)) {
      await deleteDeliverableAction(del._id, del.projectId);
      router.refresh();
    }
  };

  const filtered = deliverables.filter((del) => {
    if (selectedProject !== "ALL" && del.projectId !== selectedProject) return false;
    if (selectedStatus !== "ALL" && del.status !== selectedStatus) return false;
    if (search.trim()) {
      const term = search.toLowerCase();
      return (
        del.title.toLowerCase().includes(term) ||
        (del.description && del.description.toLowerCase().includes(term))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Controls & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-400" />
            <input
              type="text"
              placeholder="Search deliverables..."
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
            <option value="Pending">Pending</option>
            <option value="Submitted">Submitted</option>
            <option value="Approved">Approved</option>
            <option value="Revision Required">Revision Required</option>
          </select>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setEditingDeliverable(null);
            setIsModalOpen(true);
          }}
          className="gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Deliverable
        </Button>
      </div>

      {/* Main List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No deliverables found"
          description={
            search || selectedProject !== "ALL" || selectedStatus !== "ALL"
              ? "No deliverables match the active filters."
              : "Register deliverables to track asset handoffs, links, and revision history."
          }
          actionLabel={search ? undefined : "Add Deliverable"}
          onAction={
            search
              ? undefined
              : () => {
                  setEditingDeliverable(null);
                  setIsModalOpen(true);
                }
          }
        />
      ) : (
        <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
          <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <div className="col-span-4">Deliverable & Project</div>
            <div className="col-span-3">Status & Workflow</div>
            <div className="col-span-3">Attachment / Link</div>
            <div className="col-span-1 text-center">Date</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          {filtered.map((del) => (
            <div
              key={del._id}
              className="grid grid-cols-12 px-4 py-4 items-center hover:bg-neutral-50/80 transition-colors text-xs text-neutral-900"
            >
              <div className="col-span-4 pr-3">
                <div className="font-semibold text-neutral-900">{del.title}</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">
                  {del.projectTitle || "Associated Project"}
                </div>
                {del.description && (
                  <p className="text-[11px] text-neutral-500 line-clamp-1 mt-1">
                    {del.description}
                  </p>
                )}
              </div>

              <div className="col-span-3 pr-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{del.status}</Badge>
                  <select
                    value={del.status}
                    onChange={(e) =>
                      handleStatusChange(
                        del,
                        e.target.value as DeliverableStatus
                      )
                    }
                    className="h-7 px-1 text-[11px] border border-neutral-300 bg-white focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Approved">Approved</option>
                    <option value="Revision Required">Revision</option>
                  </select>
                </div>
                {del.history && del.history.length > 0 && (
                  <div className="text-[10px] text-neutral-400 mt-1">
                    Updated: {del.history[del.history.length - 1].note || del.status}
                  </div>
                )}
              </div>

              <div className="col-span-3 pr-2">
                {del.fileUrl ? (
                  <a
                    href={del.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-neutral-900 hover:underline max-w-full truncate"
                  >
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{del.fileName || "View Attachment"}</span>
                  </a>
                ) : (
                  <span className="text-neutral-400 text-[11px]">No link/file</span>
                )}
              </div>

              <div className="col-span-1 text-center font-mono text-[11px] text-neutral-600">
                {formatDate(del.submissionDate || del.createdAt)}
              </div>

              <div className="col-span-1 text-right">
                <button
                  onClick={() => handleDelete(del)}
                  className="p-1 text-neutral-400 hover:text-neutral-900 transition-colors"
                  title="Delete deliverable"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeliverableFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDeliverable(null);
        }}
        deliverable={editingDeliverable}
        projects={projects}
        preselectedProjectId={selectedProject !== "ALL" ? selectedProject : undefined}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}

