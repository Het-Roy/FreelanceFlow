"use client";

import { TaskDTO, TaskStatus } from "../types";
import { Badge } from "@/components/ui/badge";
import { updateTaskAction } from "../actions";
import { formatDate } from "@/lib/utils/formatters";
import { CheckCircle2, Clock, CircleDot, ChevronRight, ChevronLeft } from "lucide-react";

export interface KanbanBoardProps {
  tasks: TaskDTO[];
  onTaskUpdated?: () => void;
}

const COLUMNS: { id: TaskStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "To Do", label: "To Do", icon: CircleDot },
  { id: "In Progress", label: "In Progress", icon: Clock },
  { id: "Completed", label: "Completed", icon: CheckCircle2 },
];

export function KanbanBoard({ tasks, onTaskUpdated }: KanbanBoardProps) {
  const moveTask = async (task: TaskDTO, newStatus: TaskStatus) => {
    if (task.status === newStatus) return;
    await updateTaskAction(task._id, { status: newStatus }, task.projectId);
    onTaskUpdated?.();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id);
        const Icon = column.icon;

        return (
          <div
            key={column.id}
            className="border border-neutral-200 bg-neutral-50/50 flex flex-col min-h-[400px]"
          >
            <div className="p-3 border-b border-neutral-200 bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className="w-3.5 h-3.5 text-neutral-600" />
                <span className="text-xs font-semibold text-neutral-900 tracking-tight">
                  {column.label}
                </span>
              </div>
              <span className="text-[11px] font-mono font-medium text-neutral-500">
                {columnTasks.length}
              </span>
            </div>

            <div className="p-3 space-y-2.5 flex-1">
              {columnTasks.length === 0 ? (
                <div className="text-center py-8 text-[11px] text-neutral-400">
                  No tasks
                </div>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task._id}
                    className="border border-neutral-200 bg-white p-3 space-y-2 hover:border-neutral-900 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
                          {task.projectTitle || "Project"}
                        </span>
                        <h4 className="text-xs font-semibold text-neutral-900 line-clamp-2">
                          {task.title}
                        </h4>
                      </div>
                      {task.isMilestone && (
                        <Badge variant="dark" className="text-[9px]">
                          Milestone
                        </Badge>
                      )}
                    </div>

                    {task.description && (
                      <p className="text-[11px] text-neutral-500 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-neutral-100 text-[11px]">
                      <span
                        className={
                          task.isOverdue
                            ? "text-neutral-900 font-bold underline"
                            : "text-neutral-500"
                        }
                      >
                        {formatDate(task.deadline)}
                      </span>

                      {/* Quick column mover buttons */}
                      <div className="flex items-center gap-1">
                        {column.id !== "To Do" && (
                          <button
                            onClick={() =>
                              moveTask(
                                task,
                                column.id === "Completed" ? "In Progress" : "To Do"
                              )
                            }
                            className="p-1 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                            title="Move back"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {column.id !== "Completed" && (
                          <button
                            onClick={() =>
                              moveTask(
                                task,
                                column.id === "To Do" ? "In Progress" : "Completed"
                              )
                            }
                            className="p-1 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                            title="Advance stage"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

