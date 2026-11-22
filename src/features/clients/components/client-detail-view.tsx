"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClientDTO } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ClientFormModal } from "./client-form-modal";
import { deleteOrArchiveClientAction } from "../actions";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { ArrowLeft, Edit2, Archive, Trash2 } from "lucide-react";

export interface ClientDetailViewProps {
  client: ClientDTO;
  projects: ProjectDTO[];
}

export function ClientDetailView({ client, projects }: ClientDetailViewProps) {
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"archive" | "delete">("archive");
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const handleDeleteOrArchive = async () => {
    setLoading(true);
    setActionMessage(null);
    try {
      const res = await deleteOrArchiveClientAction(client._id, confirmAction);
      if (res.success) {
        if (confirmAction === "delete" && !res.isArchived) {
          router.push("/clients");
        } else {
          setActionMessage(res.message);
          setIsConfirmOpen(false);
          router.refresh();
        }
      } else {
        setActionMessage(res.error || "Action failed");
        setIsConfirmOpen(false);
      }
    } catch {
      setActionMessage("Server error occurred");
      setIsConfirmOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Clients
        </Link>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditOpen(true)}
            className="gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Client
          </Button>
          {!client.isArchived ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setConfirmAction("archive");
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
                setConfirmAction("delete");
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

      {actionMessage && (
        <div className="p-3 bg-neutral-100 border border-neutral-300 text-xs text-neutral-900 font-mono">
          {actionMessage}
        </div>
      )}

      {/* Client Overview Card */}
      <div className="border border-neutral-200 bg-white">
        <div className="p-5 border-b border-neutral-100 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-neutral-900">
                {client.name}
              </h1>
              {client.isArchived && <Badge variant="subtle">Archived Client</Badge>}
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Registered on {formatDate(client.createdAt)}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 block">
              Total Revenue Received
            </span>
            <span className="text-xl font-bold text-neutral-900 font-mono">
              {formatCurrency(client.totalReceived || 0)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
          <div className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-neutral-400 block mb-0.5">Email Address</span>
              <span className="text-neutral-800 font-medium">{client.email}</span>
            </div>
            <div>
              <span className="text-neutral-400 block mb-0.5">Phone Number</span>
              <span className="text-neutral-800 font-medium">{client.phone || "—"}</span>
            </div>
            <div>
              <span className="text-neutral-400 block mb-0.5">Company</span>
              <span className="text-neutral-800 font-medium">{client.company || "—"}</span>
            </div>
          </div>

          <div className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-neutral-400 block mb-0.5">Billing Address</span>
              <span className="text-neutral-800 font-medium">{client.address || "—"}</span>
            </div>
            <div>
              <span className="text-neutral-400 block mb-0.5">Internal Notes</span>
              <p className="text-neutral-700 whitespace-pre-wrap">{client.notes || "—"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Associated Projects Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-neutral-900">
            Associated Projects ({projects.length})
          </h2>
          <Link href={`/projects?clientId=${client._id}`}>
            <Button size="sm" variant="outline">
              New Project for this Client
            </Button>
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="border border-neutral-200 p-6 text-center text-xs text-neutral-500 bg-white">
            No projects found for this client.
          </div>
        ) : (
          <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
            <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <div className="col-span-5">Project Title</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2 text-right">Budget</div>
              <div className="col-span-2 text-right">Received</div>
              <div className="col-span-1 text-right">View</div>
            </div>

            {projects.map((proj) => (
              <Link
                key={proj._id}
                href={`/projects/${proj._id}`}
                className="grid grid-cols-12 px-4 py-3 items-center hover:bg-neutral-50/80 transition-colors text-xs text-neutral-900"
              >
                <div className="col-span-5 pr-2">
                  <div className="font-semibold text-neutral-900">{proj.title}</div>
                  <div className="text-[11px] text-neutral-500">
                    Deadline: {formatDate(proj.deadline)}
                  </div>
                </div>

                <div className="col-span-2">
                  <Badge variant="outline">{proj.status}</Badge>
                </div>

                <div className="col-span-2 text-right font-mono text-neutral-700">
                  {formatCurrency(proj.budget)}
                </div>

                <div className="col-span-2 text-right font-mono text-neutral-900">
                  {formatCurrency(proj.receivedRevenue || 0)}
                </div>

                <div className="col-span-1 text-right text-neutral-400">
                  →
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <ClientFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        client={client}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteOrArchive}
        title={confirmAction === "delete" ? "Permanently Delete Client?" : "Archive Client?"}
        description={
          confirmAction === "delete"
            ? "Permanent deletion will remove this client from the database. If this client has historical projects, they will be archived instead to safeguard project and billing integrity."
            : "Archiving hides this client from active listings while safely preserving all historical project, task, and payment data."
        }
        confirmLabel={confirmAction === "delete" ? "Delete Permanently" : "Archive Client"}
        isLoading={loading}
      />
    </div>
  );
}

