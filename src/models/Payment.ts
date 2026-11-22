import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PaymentMethod =
  | "Bank Transfer"
  | "UPI"
  | "Credit Card"
  | "PayPal"
  | "Cash"
  | "Other";

export type PaymentStatus = "Successful" | "Pending" | "Failed";

export interface IPayment extends Document {
  projectId: Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  description?: string;
  isAdvancePayment: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Associated project is required"],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, "Payment amount is required"],
      min: [0.01, "Payment amount must be greater than zero"],
    },
    paymentDate: {
      type: Date,
      required: [true, "Payment date is required"],
      default: Date.now,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "UPI", "Credit Card", "PayPal", "Cash", "Other"],
      default: "Bank Transfer",
    },
    paymentStatus: {
      type: String,
      enum: ["Successful", "Pending", "Failed"],
      default: "Successful",
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isAdvancePayment: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

