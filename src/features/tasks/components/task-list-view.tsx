"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TaskDTO, TaskStatus } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { TaskFormModal } from "./task-form-modal";
import { KanbanBoard } from "./kanban-board";
import { updateTaskAction, deleteTaskAction } from "../actions";
import { formatDate } from "@/lib/utils/formatters";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";

export interface TaskListViewProps {
  initialTasks: TaskDTO[];
  projects: ProjectDTO[];
  initialProjectId?: string;
}

export function TaskListView({
  initialTasks,
  projects,
  initialProjectId,
}: TaskListViewProps) {
  const router = useRouter();
  const [tasks] = useState<TaskDTO[]>(initialTasks);
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>(initialProjectId || "ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleTaskStatus = async (task: TaskDTO) => {
    const nextStatus: TaskStatus =
      task.status === "Completed" ? "In Progress" : "Completed";
    await updateTaskAction(task._id, { status: nextStatus }, task.projectId);
    router.refresh();
  };

  const handleDeleteTask = async (task: TaskDTO) => {
    if (confirm(`Delete task "${task.title}"?`)) {
      await deleteTaskAction(task._id, task.projectId);
      router.refresh();
    }
  };

  const filtered = tasks.filter((task) => {
    if (selectedProject !== "ALL" && task.projectId !== selectedProject) {
      return false;
    }
    if (selectedStatus !== "ALL" && task.status !== selectedStatus) {
      return false;
    }
    if (selectedPriority !== "ALL" && task.priority !== selectedPriority) {
      return false;
    }
    if (search.trim()) {
      const term = search.toLowerCase();
      return (
        task.title.toLowerCase().includes(term) ||
        (task.description && task.description.toLowerCase().includes(term))
      );
    }
    return true;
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
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* View switcher: Table vs Kanban */}
            <div className="flex border border-neutral-300">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-2 text-xs ${
                  viewMode === "list"
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-100"
                }`}
                aria-label="Table list view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`p-2 text-xs ${
                  viewMode === "kanban"
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-100"
                }`}
                aria-label="Kanban board view"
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
              New Task
            </Button>
          </div>
        </div>

        {/* Filter selects */}
        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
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
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="ALL">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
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
        </div>
      </div>

      {/* Main Display */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description={
            search || selectedProject !== "ALL" || selectedStatus !== "ALL"
              ? "No tasks match the active filters."
              : "Create your first task or milestone to start tracking workflow progress."
          }
          actionLabel={search ? undefined : "Create Task"}
          onAction={search ? undefined : () => setIsModalOpen(true)}
        />
      ) : viewMode === "kanban" ? (
        <KanbanBoard tasks={filtered} onTaskUpdated={() => router.refresh()} />
      ) : (
        /* Table List View */
        <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
          <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <div className="col-span-1">Done</div>
            <div className="col-span-4">Task & Project</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Priority</div>
            <div className="col-span-2">Deadline</div>
            <div className="col-span-1 text-right">Delete</div>
          </div>

          {filtered.map((task) => (
            <div
              key={task._id}
              className="grid grid-cols-12 px-4 py-3.5 items-center hover:bg-neutral-50/80 transition-colors text-xs text-neutral-900"
            >
              <div className="col-span-1">
                <button
                  onClick={() => toggleTaskStatus(task)}
                  className="text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  title="Toggle completed state"
                >
                  {task.status === "Completed" ? (
                    <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                  ) : (
                    <Circle className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
              </div>

              <div className="col-span-4 pr-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-semibold ${
                      task.status === "Completed"
                        ? "line-through text-neutral-400"
                        : "text-neutral-900"
                    }`}
                  >
                    {task.title}
                  </span>
                  {task.isMilestone && <Badge variant="dark">Milestone</Badge>}
                  {task.isOverdue && <Badge variant="default">Overdue</Badge>}
                </div>
                <div className="text-[11px] text-neutral-500 mt-0.5">
                  {task.projectTitle || "Associated Project"}
                </div>
              </div>

              <div className="col-span-2">
                <Badge variant="outline">{task.status}</Badge>
              </div>

              <div className="col-span-2 text-neutral-600 uppercase text-[11px]">
                {task.priority}
              </div>

              <div className="col-span-2 font-mono text-[11px] text-neutral-600">
                {formatDate(task.deadline)}
              </div>

              <div className="col-span-1 text-right">
                <button
                  onClick={() => handleDeleteTask(task)}
                  className="p-1 text-neutral-400 hover:text-neutral-900 transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projects={projects}
        preselectedProjectId={selectedProject !== "ALL" ? selectedProject : undefined}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}

