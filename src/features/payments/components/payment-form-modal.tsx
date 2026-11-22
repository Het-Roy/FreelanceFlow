"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { PaymentDTO, PaymentMethod, PaymentStatus } from "../types";
import { ProjectDTO } from "@/features/projects/types";
import { createPaymentAction, updatePaymentAction } from "../actions";
import { formatDateForInput } from "@/lib/utils/formatters";

export interface PaymentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment?: PaymentDTO | null;
  projects: ProjectDTO[];
  preselectedProjectId?: string;
  onSuccess?: (payment: PaymentDTO) => void;
}

export function PaymentFormModal({
  isOpen,
  onClose,
  payment,
  projects,
  preselectedProjectId,
  onSuccess,
}: PaymentFormModalProps) {
  const initialProjectId =
    payment?.projectId || preselectedProjectId || (projects[0]?._id ?? "");

  const [formData, setFormData] = useState({
    projectId: initialProjectId,
    amount: payment?.amount !== undefined ? payment.amount : 0,
    paymentDate: formatDateForInput(payment?.paymentDate || new Date().toISOString()),
    paymentMethod: (payment?.paymentMethod || "Bank Transfer") as PaymentMethod,
    paymentStatus: (payment?.paymentStatus || "Successful") as PaymentStatus,
    description: payment?.description || "",
    isAdvancePayment: payment?.isAdvancePayment || false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = Boolean(payment?._id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setApiError(null);

    const newErrors: Record<string, string> = {};
    if (!formData.projectId) {
      newErrors.projectId = "Please select a project";
    }
    if (formData.amount <= 0) {
      newErrors.amount = "Payment amount must be greater than zero";
    }
    if (!formData.paymentDate) {
      newErrors.paymentDate = "Payment date is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && payment?._id) {
        const res = await updatePaymentAction(
          payment._id,
          {
            projectId: formData.projectId,
            amount: Number(formData.amount),
            paymentDate: formData.paymentDate,
            paymentMethod: formData.paymentMethod,
            paymentStatus: formData.paymentStatus,
            description: formData.description,
            isAdvancePayment: formData.isAdvancePayment,
          },
          formData.projectId
        );

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to update payment");
        }
      } else {
        const res = await createPaymentAction({
          projectId: formData.projectId,
          amount: Number(formData.amount),
          paymentDate: formData.paymentDate,
          paymentMethod: formData.paymentMethod,
          paymentStatus: formData.paymentStatus,
          description: formData.description,
          isAdvancePayment: formData.isAdvancePayment,
        });

        if (res.success && res.data) {
          onSuccess?.(res.data);
          onClose();
        } else {
          setApiError(res.error || "Failed to record payment");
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
      title={isEditing ? "Edit Payment Record" : "Record New Payment"}
      description="Record client retainers, milestone installments, or invoice settlements."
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
              Payment Amount *
            </label>
            <input
              type="number"
              min="0.01"
              step="any"
              required
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900 font-mono"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
              }
              placeholder="e.g. 50000"
            />
            {errors.amount && (
              <p className="text-[11px] text-neutral-600 mt-1">{errors.amount}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Payment Date *
            </label>
            <input
              type="date"
              required
              className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.paymentDate}
              onChange={(e) =>
                setFormData({ ...formData, paymentDate: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Payment Method
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.paymentMethod}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  paymentMethod: e.target.value as PaymentMethod,
                })
              }
            >
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="UPI">UPI</option>
              <option value="Credit Card">Credit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Cash">Cash</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1">
              Payment Status
            </label>
            <select
              className="w-full h-9 px-2 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
              value={formData.paymentStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  paymentStatus: e.target.value as PaymentStatus,
                })
              }
            >
              <option value="Successful">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-neutral-800">
            <input
              type="checkbox"
              className="w-4 h-4 accent-neutral-900 border-neutral-300"
              checked={formData.isAdvancePayment}
              onChange={(e) =>
                setFormData({ ...formData, isAdvancePayment: e.target.checked })
              }
            />
            Advance / Retainer Payment
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1">
            Notes / Invoice Reference
          </label>
          <input
            type="text"
            className="w-full h-9 px-3 text-xs border border-neutral-300 bg-white focus:outline-none focus:border-neutral-900"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="e.g. Invoice #1024 - 50% Milestone 1"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Record Payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

