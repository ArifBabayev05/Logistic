import { apiRequest } from './config';

// Types
export interface StartCallRequest {
  orderId: string;
  lineId: string;
  customerId: string;
  scenario: 'substitution' | 'delay' | 'out_of_stock';
  preferredLanguage: string;
}

export interface StartCallResponse {
  callId: string;
  status: 'initiated' | 'in_progress' | 'completed' | 'failed';
}

export interface CallRecord {
  callId: string;
  scenario: string;
  productName: string;
  substituteName?: string;
  status: 'initiated' | 'in_progress' | 'completed' | 'failed' | 'escalated';
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  outcome?: string;
  startedAt: string; // ISO datetime string
}

export interface CallsListResponse {
  calls: CallRecord[];
}

// API functions
export async function startCall(
  request: StartCallRequest
): Promise<StartCallResponse> {
  return apiRequest<StartCallResponse>('/voice/start-call', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function getCalls(
  customerId?: string
): Promise<CallsListResponse> {
  const queryParam = customerId
    ? `?customerId=${encodeURIComponent(customerId)}`
    : '';
  return apiRequest<CallsListResponse>(`/voice/calls${queryParam}`);
}

