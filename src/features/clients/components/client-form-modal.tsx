"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { ClientDTO } from "../types";
import { createClientAction, updateClientAction } from "../actions";

export interface ClientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  client?: ClientDTO | null;
  onSuccess?: (client: ClientDTO) => void;
}

export function ClientFormModal({
  isOpen,
  onClose,
  client,
  onSuccess,
}: ClientFormModalProps) {
  const [formData, setFormData] = useState({
    name: client?.name || "",
    email: client?.email || "",
    phone: client?.phone || "",
    company: client?.company || "",
    address: client?.address || "",
    notes: client?.notes || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = Boolean(client?._id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setApiError(null);

    // Basic client-side check
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      newErrors.email = "Please enter a valid email address";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && client?._id) {
        const res = await updateClientAction(client._id, formData);
        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to update client");
        }
      } else {
        const res = await createClientAction(formData);
        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to create client");
        }
      }
    } catch {
      setApiError("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Client" : "Add New Client"}
      description={
        isEditing
          ? "Update contact and business details for this client."
          : "Register a new client in your freelance workspace."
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
            Client Name *
          </label>
          <input
            type="text"
            required
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Jane Doe"
          />
          {errors.name && (
            <p className="text-[11px] text-neutral-600 mt-1">{errors.name}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. jane@company.com"
            />
            {errors.email && (
              <p className="text-[11px] text-neutral-600 mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. +1 555-0199"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Company / Organization
          </label>
          <input
            type="text"
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            placeholder="e.g. Acme Corp"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Billing Address
          </label>
          <input
            type="text"
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Street, City, State, Country"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Internal Notes
          </label>
          <textarea
            rows={3}
            className="w-full p-2.5 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 resize-none"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Important preferences, rate agreements, billing cycles..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

