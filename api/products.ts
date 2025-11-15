import { apiRequest, BASE_URL } from './config';
import { RiskBreakdown, RiskFactors } from './validation';

// Product types
export interface Product {
  productCode: string;
  displayName: string;
  category?: string;
  price?: number;
}

export interface ProductSearchResponse {
  products: Product[];
  total: number;
}

export interface InventoryDetails {
  productCode: string;
  displayName: string;
  inStock: boolean;
  fillRate: number;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  riskScore: number;
  breakdown?: RiskBreakdown;
  factors?: RiskFactors;
  explanation?: string;
  totalOrders: number;
  lastOrderDate: string;
  recommendedAlternatives?: Array<{
    productCode: string;
    productName: string;
    reason: string;
  }>;
}

export interface OrderReportRequest {
  orderText: string;
  customerNumber?: string;
}

export interface OrderReportResponse {
  reportUrl?: string;
  data: {
    items: Array<{
      name: string;
      quantity: string;
      riskLevel: string;
      fillRate: number;
    }>;
    charts: {
      riskDistribution: Record<string, number>;
      fillRateData: Array<{ item: string; fillRate: number }>;
    };
    recommendations: string[];
  };
}

// API functions
export async function searchProducts(query: string): Promise<ProductSearchResponse> {
  return apiRequest<ProductSearchResponse>(
    `/api/products/search?q=${encodeURIComponent(query)}`
  );
}

export async function getProductInventory(productCode: string): Promise<InventoryDetails> {
  return apiRequest<InventoryDetails>(
    `/api/products/${encodeURIComponent(productCode)}/inventory`
  );
}

export async function exportOrderReport(
  request: OrderReportRequest
): Promise<OrderReportResponse> {
  return apiRequest<OrderReportResponse>('/api/export/order-report', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

