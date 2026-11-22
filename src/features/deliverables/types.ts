export type DeliverableStatus = "Pending" | "Submitted" | "Approved" | "Revision Required";

export interface DeliverableHistoryItem {
  status: DeliverableStatus;
  note?: string;
  updatedAt: string;
}

export interface DeliverableDTO {
  _id: string;
  title: string;
  description?: string;
  projectId: string;
  projectTitle?: string;
  submissionDate?: string | null;
  status: DeliverableStatus;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  history: DeliverableHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

