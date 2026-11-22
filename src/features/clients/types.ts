export interface ClientDTO {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  notes?: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  projectCount?: number;
  totalBilled?: number;
  totalReceived?: number;
}

