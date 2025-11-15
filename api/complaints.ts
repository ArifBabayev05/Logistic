import { apiRequest } from './config';

// Types
export interface CreateComplaintRequest {
  customerId: string;
  orderId: string;
  type: 'delivery' | 'quality' | 'substitution' | 'other';
  message: string;
}

export interface CreateComplaintResponse {
  complaintId: string;
  status: 'submitted' | 'acknowledged' | 'resolved';
}

export interface Complaint {
  complaintId: string;
  customerId: string;
  orderId: string;
  type: string;
  message: string;
  status: 'submitted' | 'acknowledged' | 'resolved';
  createdAt: string; // ISO datetime string
  resolvedAt?: string;
}

export interface ComplaintsListResponse {
  complaints: Complaint[];
}

// API functions
export async function createComplaint(
  request: CreateComplaintRequest
): Promise<CreateComplaintResponse> {
  return apiRequest<CreateComplaintResponse>('/complaints', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function getComplaints(
  customerId: string
): Promise<ComplaintsListResponse> {
  return apiRequest<ComplaintsListResponse>(
    `/complaints?customerId=${encodeURIComponent(customerId)}`
  );
}

