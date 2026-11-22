"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { TaskDTO, TaskPriority, TaskStatus } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { createTaskAction, updateTaskAction } from "../actions";
import { formatDateForInput } from "@/lib/utils/formatters";

export interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: TaskDTO | null;
  projects: ProjectDTO[];
  preselectedProjectId?: string;
  onSuccess?: (task: TaskDTO) => void;
}

export function TaskFormModal({
  isOpen,
  onClose,
  task,
  projects,
  preselectedProjectId,
  onSuccess,
}: TaskFormModalProps) {
  const initialProjectId =
    task?.projectId || preselectedProjectId || (projects[0]?._id ?? "");

  const [formData, setFormData] = useState({
    title: task?.title || "",
    description: task?.description || "",
    projectId: initialProjectId,
    isMilestone: task?.isMilestone || false,
    deadline: formatDateForInput(task?.deadline),
    priority: (task?.priority || "Medium") as TaskPriority,
    status: (task?.status || "To Do") as TaskStatus,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = Boolean(task?._id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setApiError(null);

    const newErrors: Record<string, string> = {};
    if (!formData.title.trim() || formData.title.trim().length < 2) {
      newErrors.title = "Task title must be at least 2 characters";
    }
    if (!formData.projectId) {
      newErrors.projectId = "Please select a project";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && task?._id) {
        const res = await updateTaskAction(
          task._id,
          {
            title: formData.title,
            description: formData.description,
            projectId: formData.projectId,
            isMilestone: formData.isMilestone,
            deadline: formData.deadline || null,
            priority: formData.priority,
            status: formData.status,
          },
          formData.projectId
        );

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to update task");
        }
      } else {
        const res = await createTaskAction({
          title: formData.title,
          description: formData.description,
          projectId: formData.projectId,
          isMilestone: formData.isMilestone,
          deadline: formData.deadline || null,
          priority: formData.priority,
          status: formData.status,
        });

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to create task");
        }
      }
    } catch {
      setApiError("Unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Task" : "Create New Task"}
      description={
        isEditing
          ? "Update task details, deadline, milestone flag, and status."
          : "Add an actionable task or key project milestone."
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <div className="p-3 bg-neutral-100 border border-neutral-300 text-xs text-neutral-900 font-mono">
            {apiError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Task Title *
          </label>
          <input
            type="text"
            required
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Set up authentication middleware"
          />
          {errors.title && (
            <p className="text-[11px] text-neutral-600 mt-1">{errors.title}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Associated Project *
          </label>
          <select
            required
            className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.projectId}
            onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
          >
            <option value="">Select a project...</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
          {errors.projectId && (
            <p className="text-[11px] text-neutral-600 mt-1">{errors.projectId}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Deadline
            </label>
            <input
              type="date"
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Priority
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value as TaskPriority })
              }
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 items-center">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Status
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as TaskStatus })
              }
            >
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="pt-5">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-neutral-800">
              <input
                type="checkbox"
                className="w-4 h-4 accent-neutral-900 border-neutral-300"
                checked={formData.isMilestone}
                onChange={(e) =>
                  setFormData({ ...formData, isMilestone: e.target.checked })
                }
              />
              Mark as Major Milestone
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Task Description
          </label>
          <textarea
            rows={3}
            className="w-full p-2.5 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 resize-none"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Details, acceptance criteria, relevant references..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

