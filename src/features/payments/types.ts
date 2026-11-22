export type PaymentMethod =
  | "Bank Transfer"
  | "UPI"
  | "Credit Card"
  | "PayPal"
  | "Cash"
  | "Other";

export type PaymentStatus = "Successful" | "Pending" | "Failed";

export interface PaymentDTO {
  _id: string;
  projectId: string;
  projectTitle?: string;
  clientName?: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  description?: string;
  isAdvancePayment: boolean;
  createdAt: string;
  updatedAt: string;
}

