"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProjectDTO } from "../types";
import { ClientDTO } from "@/features/clients/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { ProjectFormModal } from "./project-form-modal";
import { ProjectProgressBar } from "./project-progress-bar";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { Search, Plus, LayoutGrid, List } from "lucide-react";

export interface ProjectListViewProps {
  initialProjects: ProjectDTO[];
  clients: ClientDTO[];
  initialClientId?: string;
}

export function ProjectListView({
  initialProjects,
  clients,
  initialClientId,
}: ProjectListViewProps) {
  const router = useRouter();
  const [projects] = useState<ProjectDTO[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<string>(initialClientId || "ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"deadline" | "createdAt" | "budget">("deadline");
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = projects
    .filter((project) => {
      if (selectedClient !== "ALL") {
        const pClientId =
          typeof project.clientId === "object" && "_id" in project.clientId
            ? (project.clientId as { _id: string })._id
            : (project.clientId as string);
        if (pClientId !== selectedClient) return false;
      }

      if (selectedStatus !== "ALL" && project.status !== selectedStatus) {
        return false;
      }

      if (selectedPriority !== "ALL" && project.priority !== selectedPriority) {
        return false;
      }

      if (search.trim()) {
        const term = search.toLowerCase();
        const matchesTitle = project.title.toLowerCase().includes(term);
        const clientName =
          typeof project.clientId === "object" && "name" in project.clientId
            ? (project.clientId as { name?: string }).name?.toLowerCase() || ""
            : "";
        return matchesTitle || clientName.includes(term);
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "deadline") {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      if (sortBy === "budget") {
        return b.budget - a.budget;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="space-y-6">
      {/* Controls & Filter Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-neutral-400" />
            <input
              type="text"
              placeholder="Search projects or clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* View switcher */}
            <div className="flex border border-neutral-300">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-2 text-xs ${
                  viewMode === "list"
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-100"
                }`}
                aria-label="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("card")}
                className={`p-2 text-xs ${
                  viewMode === "card"
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-100"
                }`}
                aria-label="Card view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              New Project
            </Button>
          </div>
        </div>

        {/* Filter selects */}
        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Clients</option>
            {clients.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Statuses</option>
            <option value="Planning">Planning</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "deadline" | "createdAt" | "budget")
            }
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="deadline">Sort by Deadline</option>
            <option value="createdAt">Sort by Newest</option>
            <option value="budget">Sort by Budget</option>
          </select>
        </div>
      </div>

      {/* Projects Display */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No projects found"
          description={
            search || selectedClient !== "ALL" || selectedStatus !== "ALL"
              ? "No projects match the current filter criteria."
              : "Create your first project to organize tasks, deadlines, and milestones."
          }
          actionLabel={search ? undefined : "Create Project"}
          onAction={search ? undefined : () => setIsModalOpen(true)}
        />
      ) : viewMode === "list" ? (
        <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
          <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <div className="col-span-4">Project & Client</div>
            <div className="col-span-2">Status / Priority</div>
            <div className="col-span-2">Progress</div>
            <div className="col-span-2 text-right">Budget / Balance</div>
            <div className="col-span-1 text-center">Deadline</div>
            <div className="col-span-1 text-right">Open</div>
          </div>

          {filtered.map((proj) => {
            const clientName =
              typeof proj.clientId === "object" && "name" in proj.clientId
                ? (proj.clientId as { name?: string }).name
                : "Client";

            return (
              <Link
                key={proj._id}
                href={`/projects/${proj._id}`}
                className="grid grid-cols-12 px-4 py-3.5 items-center hover:bg-neutral-50/80 transition-colors text-xs text-neutral-900"
              >
                <div className="col-span-4 pr-3">
                  <div className="font-semibold text-neutral-900">{proj.title}</div>
                  <div className="text-[11px] text-neutral-500 mt-0.5">{clientName}</div>
                </div>

                <div className="col-span-2 flex flex-col gap-1 items-start">
                  <Badge variant="outline">{proj.status}</Badge>
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider">
                    {proj.priority} Priority
                  </span>
                </div>

                <div className="col-span-2 pr-4">
                  <ProjectProgressBar progress={proj.progress || 0} />
                </div>

                <div className="col-span-2 text-right pr-2">
                  <div className="font-mono font-medium text-neutral-900">
                    {formatCurrency(proj.budget)}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-mono">
                    Bal: {formatCurrency(proj.outstandingBalance || 0)}
                  </div>
                </div>

                <div className="col-span-1 text-center text-[11px] text-neutral-600">
                  {formatDate(proj.deadline)}
                </div>

                <div className="col-span-1 text-right text-neutral-400">
                  →
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        /* Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((proj) => {
            const clientName =
              typeof proj.clientId === "object" && "name" in proj.clientId
                ? (proj.clientId as { name?: string }).name
                : "Client";

            return (
              <Link
                key={proj._id}
                href={`/projects/${proj._id}`}
                className="border border-neutral-200 bg-white p-4 flex flex-col justify-between hover:border-neutral-900 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[11px] text-neutral-400 uppercase tracking-wider">
                      {clientName}
                    </span>
                    <Badge variant="outline">{proj.status}</Badge>
                  </div>

                  <h3 className="font-semibold text-sm text-neutral-900 mb-2 line-clamp-1">
                    {proj.title}
                  </h3>

                  {proj.description && (
                    <p className="text-xs text-neutral-500 line-clamp-2 mb-4">
                      {proj.description}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-3 border-t border-neutral-100">
                  <ProjectProgressBar progress={proj.progress || 0} />

                  <div className="flex justify-between items-center text-xs font-mono pt-1">
                    <span className="text-neutral-500">
                      Budget: {formatCurrency(proj.budget)}
                    </span>
                    <span className="text-neutral-900 font-medium">
                      Bal: {formatCurrency(proj.outstandingBalance || 0)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-neutral-400">
                    <span>Deadline: {formatDate(proj.deadline)}</span>
                    <span className="uppercase">{proj.priority} Priority</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <ProjectFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        clients={clients}
        preselectedClientId={selectedClient !== "ALL" ? selectedClient : undefined}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}

