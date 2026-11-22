import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type DeliverableStatus = "Pending" | "Submitted" | "Approved" | "Revision Required";

export interface IDeliverableHistory {
  status: DeliverableStatus;
  note?: string;
  updatedAt: Date;
}

export interface IDeliverable extends Document {
  title: string;
  description?: string;
  projectId: Types.ObjectId;
  submissionDate?: Date | null;
  status: DeliverableStatus;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  history: IDeliverableHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const DeliverableHistorySchema = new Schema<IDeliverableHistory>(
  {
    status: {
      type: String,
      enum: ["Pending", "Submitted", "Approved", "Revision Required"],
      required: true,
    },
    note: {
      type: String,
      default: "",
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const DeliverableSchema = new Schema<IDeliverable>(
  {
    title: {
      type: String,
      required: [true, "Deliverable title is required"],
      trim: true,
      maxlength: [200, "Deliverable title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Associated project is required"],
      index: true,
    },
    submissionDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["Pending", "Submitted", "Approved", "Revision Required"],
      default: "Pending",
      index: true,
    },
    fileUrl: {
      type: String,
      trim: true,
      default: "",
    },
    fileName: {
      type: String,
      trim: true,
      default: "",
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    history: {
      type: [DeliverableHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Deliverable: Model<IDeliverable> =
  mongoose.models.Deliverable ||
  mongoose.model<IDeliverable>("Deliverable", DeliverableSchema);

