"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClientDTO } from "../types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { ClientFormModal } from "./client-form-modal";
import { formatCurrency } from "@/lib/utils/formatters";
import { Search, Plus } from "lucide-react";

export interface ClientListViewProps {
  initialClients: ClientDTO[];
}

export function ClientListView({ initialClients }: ClientListViewProps) {
  const router = useRouter();
  const [clients] = useState<ClientDTO[]>(initialClients);
  const [search, setSearch] = useState("");
  const [filterArchived, setFilterArchived] = useState<"active" | "all" | "archived">("active");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = clients.filter((client) => {
    if (filterArchived === "active" && client.isArchived) return false;
    if (filterArchived === "archived" && !client.isArchived) return false;

    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      client.name.toLowerCase().includes(term) ||
      client.email.toLowerCase().includes(term) ||
      (client.company && client.company.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            />
          </div>
          <select
            value={filterArchived}
            onChange={(e) => setFilterArchived(e.target.value as "active" | "all" | "archived")}
            className="h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="active">Active Only</option>
            <option value="all">All Clients</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <Button
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Client
        </Button>
      </div>

      {/* Directory list */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No clients found"
          description={
            search
              ? "No clients match your search query."
              : "Register your first client to start organizing projects and recording payments."
          }
          actionLabel={search ? undefined : "Add Client"}
          onAction={search ? undefined : () => setIsModalOpen(true)}
        />
      ) : (
        <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
          <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <div className="col-span-4">Client</div>
            <div className="col-span-3">Company / Contact</div>
            <div className="col-span-2 text-center">Projects</div>
            <div className="col-span-2 text-right">Revenue</div>
            <div className="col-span-1 text-right">Details</div>
          </div>

          {filtered.map((client) => (
            <Link
              key={client._id}
              href={`/clients/${client._id}`}
              className="grid grid-cols-12 px-4 py-3.5 items-center hover:bg-neutral-50/80 transition-colors text-xs text-neutral-900"
            >
              <div className="col-span-4 pr-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-neutral-900">{client.name}</span>
                  {client.isArchived && <Badge variant="subtle">Archived</Badge>}
                </div>
                <div className="text-neutral-500 text-[11px] mt-0.5">{client.email}</div>
              </div>

              <div className="col-span-3 pr-2 text-neutral-600">
                <div>{client.company || "—"}</div>
                {client.phone && <div className="text-neutral-400 text-[11px]">{client.phone}</div>}
              </div>

              <div className="col-span-2 text-center">
                <span className="font-medium text-neutral-800">
                  {client.projectCount || 0}
                </span>
              </div>

              <div className="col-span-2 text-right font-mono text-neutral-800">
                {formatCurrency(client.totalReceived || 0)}
              </div>

              <div className="col-span-1 text-right text-neutral-400">
                →
              </div>
            </Link>
          ))}
        </div>
      )}

      <ClientFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          router.refresh();
        }}
      />
    </div>
  );
}

