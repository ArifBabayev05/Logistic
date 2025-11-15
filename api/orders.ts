import { apiRequest } from './config';

// Types for Parse Order Text
export interface ParseTextRequest {
  text: string;
}

export interface ParsedItem {
  tempId: string;
  productName: string;
  quantityText: string;
  notes: string | null;
}

export interface ParseTextResponse {
  items: ParsedItem[];
}

// Types for Risk Score Calculation
export interface RiskScoreItem {
  productCode: string;
  quantity: number;
}

export interface RiskScoreRequest {
  customerNumber?: string | null;
  deliveryDate?: string | null;
  items: RiskScoreItem[];
}

export interface RiskFactors {
  fillRate: number | null;
  shortageFrequency: number | null;
  replacementIntensity: number | null;
  supplierReliability: number | null;
}

export interface RiskScoredItem {
  productCode: string;
  productName?: string; // Optional, may not be present in all responses
  risk: 'HIGH' | 'MEDIUM' | 'LOW';
  riskScore: number;
  factors: RiskFactors;
  explanation: string;
}

export interface RiskScoreMeta {
  customerNumber: string | null;
  deliveryDate: string | null;
  totalItems: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
}

export interface RiskScoreResponse {
  items: RiskScoredItem[];
  meta: RiskScoreMeta;
}

// API functions
export async function parseOrderText(
  request: ParseTextRequest
): Promise<ParseTextResponse> {
  return apiRequest<ParseTextResponse>('/api/orders/parse-text', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function calculateRiskScore(
  request: RiskScoreRequest
): Promise<RiskScoreResponse> {
  return apiRequest<RiskScoreResponse>('/api/orders/risk-score', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// Helper functions
export function getRiskColor(risk: 'HIGH' | 'MEDIUM' | 'LOW'): string {
  switch (risk) {
    case 'HIGH':
      return '#ef4444';
    case 'MEDIUM':
      return '#f59e0b';
    case 'LOW':
      return '#10b981';
    default:
      return '#6b7280';
  }
}

export function getRiskPercentage(score: number): number {
  return Math.round(score * 100);
}

export function formatFillRate(fillRate: number | null): string {
  if (fillRate === null) return 'N/A';
  return `${(fillRate * 100).toFixed(1)}%`;
}

export function isHighRisk(score: number): boolean {
  return score > 0.7;
}

