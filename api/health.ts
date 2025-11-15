import { apiRequest } from './config';

// Types
export interface HealthResponse {
  status: string;
  timestamp: string;
  dataLoaded: boolean;
  stats: {
    sales: number;
    products: number;
    customers: number;
  };
}

// API functions
export async function checkHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>('/api/health');
}

