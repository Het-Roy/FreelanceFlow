"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { DeliverableDTO, DeliverableStatus } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { createDeliverableAction, updateDeliverableAction } from "../actions";
import { formatDateForInput } from "@/lib/utils/formatters";
import { Upload } from "lucide-react";

export interface DeliverableFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliverable?: DeliverableDTO | null;
  projects: ProjectDTO[];
  preselectedProjectId?: string;
  onSuccess?: (deliverable: DeliverableDTO) => void;
}

export function DeliverableFormModal({
  isOpen,
  onClose,
  deliverable,
  projects,
  preselectedProjectId,
  onSuccess,
}: DeliverableFormModalProps) {
  const initialProjectId =
    deliverable?.projectId || preselectedProjectId || (projects[0]?._id ?? "");

  const [formData, setFormData] = useState({
    title: deliverable?.title || "",
    description: deliverable?.description || "",
    projectId: initialProjectId,
    submissionDate: formatDateForInput(deliverable?.submissionDate),
    status: (deliverable?.status || "Pending") as DeliverableStatus,
    fileUrl: deliverable?.fileUrl || "",
    fileName: deliverable?.fileName || "",
    fileSize: deliverable?.fileSize || 0,
    statusNote: "",
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = Boolean(deliverable?._id);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setApiError(null);

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });
      const data = await res.json();
      if (data.success) {
        setFormData((prev) => ({
          ...prev,
          fileUrl: data.data.url,
          fileName: data.data.name,
          fileSize: data.data.size,
        }));
      } else {
        setApiError(data.error || "File upload failed");
      }
    } catch {
      setApiError("Network error during file upload");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!formData.title.trim()) {
      setApiError("Please enter a deliverable title");
      return;
    }
    if (!formData.projectId) {
      setApiError("Please select an associated project");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && deliverable?._id) {
        const res = await updateDeliverableAction(
          deliverable._id,
          {
            title: formData.title,
            description: formData.description,
            projectId: formData.projectId,
            submissionDate: formData.submissionDate || null,
            status: formData.status,
            fileUrl: formData.fileUrl,
            fileName: formData.fileName,
            fileSize: formData.fileSize,
            statusNote: formData.statusNote || undefined,
          },
          formData.projectId
        );

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to update deliverable");
        }
      } else {
        const res = await createDeliverableAction({
          title: formData.title,
          description: formData.description,
          projectId: formData.projectId,
          submissionDate: formData.submissionDate || null,
          status: formData.status,
          fileUrl: formData.fileUrl,
          fileName: formData.fileName,
          fileSize: formData.fileSize,
          statusNote: formData.statusNote || "",
        });

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to create deliverable");
        }
      }
    } catch {
      setApiError("Unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Deliverable" : "New Deliverable"}
      description="Track client assets, deliverables, links, and approval statuses."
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
            Deliverable Title *
          </label>
          <input
            type="text"
            required
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Final Production Build & Asset Bundle"
          />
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
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Submission Date
            </label>
            <input
              type="date"
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.submissionDate}
              onChange={(e) =>
                setFormData({ ...formData, submissionDate: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Approval Status
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as DeliverableStatus,
                })
              }
            >
              <option value="Pending">Pending</option>
              <option value="Submitted">Submitted</option>
              <option value="Approved">Approved</option>
              <option value="Revision Required">Revision Required</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Deliverable Link / URL
          </label>
          <input
            type="text"
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.fileUrl}
            onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
            placeholder="e.g. https://www.figma.com/file/... or GitHub PR link"
          />
        </div>

        {/* File upload option */}
        <div className="border border-dashed border-neutral-300 p-3 bg-neutral-50/50">
          <label className="block text-[11px] font-medium text-neutral-700 mb-1">
            Or Attach File (Max 10MB: PDF, ZIP, PNG, JPG, MD, JSON)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              className="text-xs text-neutral-600 file:mr-2 file:py-1 file:px-2.5 file:border file:border-neutral-300 file:text-xs file:bg-white file:cursor-pointer hover:file:bg-neutral-100"
            />
            {uploading && (
              <span className="text-[11px] text-neutral-500 flex items-center gap-1">
                <Upload className="w-3 h-3 animate-spin" /> Uploading...
              </span>
            )}
          </div>
          {formData.fileName && (
            <div className="text-[11px] text-neutral-800 font-mono mt-1">
              Attached: {formData.fileName}
            </div>
          )}
        </div>

        {isEditing && (
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Status Change Note (Added to History)
            </label>
            <input
              type="text"
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.statusNote}
              onChange={(e) =>
                setFormData({ ...formData, statusNote: e.target.value })
              }
              placeholder="e.g. Client requested revisions on layout header"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Description & Acceptance Criteria
          </label>
          <textarea
            rows={2}
            className="w-full p-2.5 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 resize-none"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="Context, specs, deployment notes..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Deliverable"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

