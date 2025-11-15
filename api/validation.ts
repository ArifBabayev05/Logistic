import { BASE_URL } from './config';

export interface RiskBreakdown {
  fillRate: number;
  recentPerformance: number;
  volatility: number;
  demandConsistency: number;
  timeDecay: number;
}

export interface RiskFactors {
  recentFillRate: number;
  demandTrend: string;
  orderVolatility: number;
  daysSinceLastOrder: number;
  salesCount: number;
}

export interface ParsedItem {
  parsedName: string;
  parsedQuantity: string;
  confidence: 'high' | 'medium' | 'low';
  matches: Array<{
    productCode: string;
    productName: string;
    matchScore: number;
    matchType: string;
  }>;
  bestMatch?: {
    productCode: string;
    productName: string;
    matchScore: number;
    matchType: string;
  };
  inventory?: {
    inStock: boolean;
    fillRate: number;
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    riskScore: number;
    riskFactors: string[];
    totalOrders: number;
    lastOrderDate: string;
    recommendedAlternatives: Array<{
      productCode: string;
      productName: string;
      reason: string;
    }>;
    // New fields
    breakdown?: RiskBreakdown;
    factors?: RiskFactors;
    explanation?: string;
  };
}

export interface ValidationResponse {
  parsedItems: ParsedItem[];
  summary: {
    totalItems: number;
    matchedItems: number;
    unmatchedItems: number;
    highRiskCount: number;
    mediumRiskCount: number;
    lowRiskCount: number;
    outOfStockCount: number;
    overallRiskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  meta: {
    customerNumber?: string;
    processedAt: string;
  };
}

export interface ValidateOrderRequest {
  text: string;
  customerNumber?: string;
}

export async function validateAndCheckOrder(
  request: ValidateOrderRequest
): Promise<ValidationResponse> {
  const response = await fetch(`${BASE_URL}/api/orders/validate-and-check`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

