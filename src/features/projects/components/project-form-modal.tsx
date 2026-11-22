"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { ProjectDTO, ProjectPriority, ProjectStatus } from "../types";
import { ClientDTO } from "@/features/clients/types";
import { createProjectAction, updateProjectAction } from "../actions";
import { formatDateForInput } from "@/lib/utils/formatters";

export interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: ProjectDTO | null;
  clients: ClientDTO[];
  preselectedClientId?: string;
  onSuccess?: (project: ProjectDTO) => void;
}

export function ProjectFormModal({
  isOpen,
  onClose,
  project,
  clients,
  preselectedClientId,
  onSuccess,
}: ProjectFormModalProps) {
  const initialClientId =
    project?.clientId && typeof project.clientId === "object"
      ? (project.clientId as { _id: string })._id
      : (project?.clientId as string) || preselectedClientId || (clients[0]?._id ?? "");

  const [formData, setFormData] = useState({
    title: project?.title || "",
    description: project?.description || "",
    clientId: initialClientId,
    budget: project?.budget !== undefined ? project.budget : 0,
    startDate: formatDateForInput(project?.startDate),
    deadline: formatDateForInput(project?.deadline),
    priority: (project?.priority || "Medium") as ProjectPriority,
    status: (project?.status || "Planning") as ProjectStatus,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = Boolean(project?._id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setApiError(null);

    const newErrors: Record<string, string> = {};
    if (!formData.title.trim() || formData.title.trim().length < 2) {
      newErrors.title = "Project title must be at least 2 characters";
    }
    if (!formData.clientId) {
      newErrors.clientId = "Please select a client";
    }
    if (formData.budget < 0) {
      newErrors.budget = "Budget cannot be negative";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && project?._id) {
        const res = await updateProjectAction(project._id, {
          title: formData.title,
          description: formData.description,
          clientId: formData.clientId,
          budget: Number(formData.budget),
          startDate: formData.startDate || null,
          deadline: formData.deadline || null,
          priority: formData.priority,
          status: formData.status,
        });

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to update project");
        }
      } else {
        const res = await createProjectAction({
          title: formData.title,
          description: formData.description,
          clientId: formData.clientId,
          budget: Number(formData.budget),
          startDate: formData.startDate || null,
          deadline: formData.deadline || null,
          priority: formData.priority,
          status: formData.status,
        });

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to create project");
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
      title={isEditing ? "Edit Project" : "Create New Project"}
      description={
        isEditing
          ? "Update project specifications, timeline, budget, and status."
          : "Define project scope, client, budget, and deadlines."
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <div className="p-3 bg-neutral-100 border border-neutral-300 text-xs text-neutral-900 font-mono">
            {apiError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Project Title *
          </label>
          <input
            type="text"
            required
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Mobile Banking App Revamp"
          />
          {errors.title && (
            <p className="text-[11px] text-neutral-600 mt-1">{errors.title}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Associated Client *
            </label>
            <select
              required
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.clientId}
              onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
            >
              <option value="">Select a client...</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} {c.company ? `(${c.company})` : ""}
                </option>
              ))}
            </select>
            {errors.clientId && (
              <p className="text-[11px] text-neutral-600 mt-1">{errors.clientId}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Total Project Budget *
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 font-mono"
              value={formData.budget}
              onChange={(e) =>
                setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })
              }
              placeholder="e.g. 150000"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Start Date
            </label>
            <input
              type="date"
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Target Deadline
            </label>
            <input
              type="date"
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Priority Level
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value as ProjectPriority })
              }
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Project Status
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as ProjectStatus })
              }
            >
              <option value="Planning">Planning</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Project Scope & Description
          </label>
          <textarea
            rows={3}
            className="w-full p-2.5 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 resize-none"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Key deliverables, tech stack details, milestone expectations..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

