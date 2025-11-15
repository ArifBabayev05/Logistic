import { apiRequest } from './config';

// Types
export interface SupplierInquiryRequest {
  orderId: string;
  lineId: string;
  productId: string;
}

export interface SupplierInquiryResponse {
  status: 'pending_supplier_reply';
}

export interface SupplierOffer {
  supplierId: string;
  eta: string; // ISO date string
  availableQty: number;
  comment?: string;
}

export interface InquiryStatusResponse {
  status: 'pending' | 'responded' | 'no_response';
  offers: SupplierOffer[];
}

// API functions
export async function startSupplierInquiry(
  request: SupplierInquiryRequest
): Promise<SupplierInquiryResponse> {
  return apiRequest<SupplierInquiryResponse>('/supplier/inquiry', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function getInquiryStatus(
  orderId: string,
  lineId: string
): Promise<InquiryStatusResponse> {
  return apiRequest<InquiryStatusResponse>(
    `/supplier/inquiry-status?orderId=${encodeURIComponent(orderId)}&lineId=${encodeURIComponent(lineId)}`
  );
}

