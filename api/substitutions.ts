import { apiRequest } from './config';

// Types for Substitutions
export interface SubstitutionCandidate {
  productCode: string;
  score: number;
  coOccurrenceCount: number;
  timesUsedAsReplacement: number;
  displayName: string;
  // New enhanced fields
  nameSimilarity?: number;
  ingredientSimilarity?: number;
  coOccurrencePercent?: number;
  replacementPercent?: number;
  reasons?: string[];
  aiReasoning?: string;
}

export interface SubstitutionsResponse {
  original: {
    productCode: string;
    displayName: string;
  };
  candidates: SubstitutionCandidate[];
  // New analysis fields
  analysis?: {
    customerSampleSize: number;
    totalCandidates: number;
    method: string;
  };
}

export interface BatchSubstitutionsRequest {
  productCodes: string[];
}

export interface BatchSubstitutionsResponse {
  [productCode: string]: SubstitutionsResponse;
}

// Legacy types for backward compatibility (mapped from new API)
export interface SubstitutionCandidateLegacy {
  productId: string;
  name: string;
  similarity: number; // 0-100
  allergenStatus: 'safe' | 'warning' | 'unsafe';
  priceDifference?: number;
  tier?: string;
  explanation?: string;
}

export interface ConfirmSubstitutionRequest {
  orderId: string;
  lineId: string;
  chosenProductId: string;
  source: 'auto' | 'manual';
}

export interface ConfirmSubstitutionResponse {
  status: 'ok';
}

export interface RejectSubstitutionRequest {
  orderId: string;
  lineId: string;
  reason: string;
}

export interface RejectSubstitutionResponse {
  status: 'supplier_inquiry_started';
}

// API functions
export async function getSubstitutions(
  productCode: string
): Promise<SubstitutionsResponse> {
  return apiRequest<SubstitutionsResponse>(
    `/api/substitutions?productCode=${encodeURIComponent(productCode)}`
  );
}

export async function getBatchSubstitutions(
  productCodes: string[]
): Promise<BatchSubstitutionsResponse> {
  return apiRequest<BatchSubstitutionsResponse>('/api/substitutions/batch', {
    method: 'POST',
    body: JSON.stringify({ productCodes }),
  });
}

// Legacy functions for backward compatibility
export async function confirmSubstitution(
  request: ConfirmSubstitutionRequest
): Promise<ConfirmSubstitutionResponse> {
  // Note: This endpoint may not exist in the backend API
  // Keeping for backward compatibility
  return apiRequest<ConfirmSubstitutionResponse>('/api/substitutions/confirm', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function rejectSubstitution(
  request: RejectSubstitutionRequest
): Promise<RejectSubstitutionResponse> {
  // Note: This endpoint may not exist in the backend API
  // Keeping for backward compatibility
  return apiRequest<RejectSubstitutionResponse>('/api/substitutions/reject', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// Helper function to convert API candidate to legacy format
export function convertToLegacyCandidate(
  candidate: SubstitutionCandidate
): SubstitutionCandidateLegacy {
  return {
    productId: candidate.productCode,
    name: candidate.displayName,
    similarity: Math.round(candidate.score * 100),
    allergenStatus: 'safe', // Default, as API doesn't provide this
    explanation: `Score: ${(candidate.score * 100).toFixed(0)}% | Used ${candidate.timesUsedAsReplacement} times as replacement | Co-occurs ${candidate.coOccurrenceCount} times`,
  };
}

