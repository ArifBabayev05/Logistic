import { apiRequest } from './config';

// Types for Metrics Summary
export interface MetricsSummaryResponse {
  totalSalesRows: number;
  totalReplacementRows: number;
  productName: string;
  totalPurchaseRows: number;
  uniqueProductsInSales: number;
  productsWithAnyShortage: number;
  uniqueCustomers: number;
  totalProductsInCatalog: number;
}

// Types for Product Statistics
export interface ProductStatisticsResponse {
  productCode: string;
  productName: string;
  totalOrders: number;
  totalQuantityOrdered: number;
  totalQuantityDelivered: number;
  fillRate: number;
  shortageCount: number;
  uniqueCustomers: number;
}

// Types for Customer Statistics
export interface CustomerStatisticsResponse {
  customerNumber: string;
  totalOrders: number;
  productName: string;
  uniqueProductsOrdered: number;
  totalQuantityOrdered: number;
  totalQuantityDelivered: number;
  overallFillRate: number;
  ordersWithShortage: number;
}

// Types for Top Products
export interface TopProduct {
  productCode: string;
  productName: string;
  value: number;
  displayName: string;
}

export interface TopProductsResponse {
  products: TopProduct[];
}

// API functions
export async function getMetricsSummary(): Promise<MetricsSummaryResponse> {
  return apiRequest<MetricsSummaryResponse>('/api/metrics/summary');
}

export async function getProductStatistics(
  productCode: string,
  productName: string,
): Promise<ProductStatisticsResponse | null> {
  try {
    return await apiRequest<ProductStatisticsResponse>(
      `/api/metrics/product?productCode=${encodeURIComponent(productCode)}`
    );
  } catch (error: any) {
    // Return null for 404 (product not found)
    if (error.message?.includes('404') || error.message?.includes('Not Found')) {
      return null;
    }
    throw error;
  }
}

export async function getCustomerStatistics(
  customerNumber: string
): Promise<CustomerStatisticsResponse | null> {
  try {
    return await apiRequest<CustomerStatisticsResponse>(
      `/api/metrics/customer?customerNumber=${encodeURIComponent(customerNumber)}`
    );
  } catch (error: any) {
    // Return null for 404 (customer not found)
    if (error.message?.includes('404') || error.message?.includes('Not Found')) {
      return null;
    }
    throw error;
  }
}

export async function getTopProducts(
  limit: number = 10,
  sortBy: 'orders' | 'quantity' | 'shortage' = 'orders'
): Promise<TopProductsResponse> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    sortBy,
  });
  return apiRequest<TopProductsResponse>(
    `/api/metrics/top-products?${params.toString()}`
  );
}

