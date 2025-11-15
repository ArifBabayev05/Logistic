# API Integration Documentation

## Overview

This app integrates with the AimoFlow AI backend via REST APIs exposed through n8n. All API functions are located in the `/api` directory and use React Query for data fetching and caching.

## API Configuration

- **Base URL**: Configured in `api/config.ts`
  - Default: `https://api.aimoflow.local`
  - Can be overridden via `EXPO_PUBLIC_API_URL` environment variable

## API Modules

### 1. Orders (`api/orders.ts`)
- `parseOrderText()` - Parse order text into structured items
- `calculateRiskScore()` - Calculate risk scores for order items

### 2. Substitutions (`api/substitutions.ts`)
- `getSubstitutions()` - Get substitution candidates for a product
- `confirmSubstitution()` - Confirm a substitution choice
- `rejectSubstitution()` - Reject a substitution and start supplier inquiry

### 3. Voice/Calls (`api/voice.ts`)
- `getCalls()` - Get list of AI calls
- `startCall()` - Initiate an AI voice call

### 4. Supplier (`api/supplier.ts`)
- `startSupplierInquiry()` - Start a supplier inquiry for a product
- `getInquiryStatus()` - Get status of a supplier inquiry

### 5. Complaints (`api/complaints.ts`)
- `createComplaint()` - Submit a customer complaint
- `getComplaints()` - Get list of complaints for a customer

### 6. Metrics (`api/metrics.ts`)
- `getMetricsSummary()` - Get aggregated metrics summary

## Screen Integrations

### ✅ MetricsScreen (`app/(tabs)/metrics.tsx`)
- **Status**: Fully integrated
- **API**: `getMetricsSummary()`
- **Features**: Loading states, error handling, data transformation


### ✅ SubstitutionsScreen (`app/(tabs)/substitutions.tsx`)
- **Status**: Fully integrated
- **APIs**: `getSubstitutions()`, `confirmSubstitution()`, `rejectSubstitution()`
- **Features**: 
  - Accept/Reject buttons with mutations
  - Loading states during mutations
  - Success/error alerts
  - Query invalidation after mutations

### ⚠️ PredictionsScreen (`app/(tabs)/predictions.tsx`)
- **Status**: Structure ready, using mock data
- **APIs**: `calculateRiskScore()` (available but not yet integrated)
- **Note**: Currently displays mock products. To integrate:
  1. Fetch orders/items from context or another source
  2. Call `calculateRiskScore()` with items
  3. Display risk-scored items

## Usage Examples

### Using React Query Hooks

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { getMetricsSummary } from '@/api/metrics';

// Query example
const { data, isLoading, error } = useQuery({
  queryKey: ['metrics', 'summary'],
  queryFn: () => getMetricsSummary(),
});

// Mutation example
const mutation = useMutation({
  mutationFn: confirmSubstitution,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['substitutions'] });
  },
});
```

## Error Handling

All API functions throw errors that are caught by React Query. Errors are displayed in UI with:
- Loading indicators during fetch
- Error messages with retry options
- Empty states when no data is available

## Next Steps

1. **Authentication**: Add auth tokens to API requests
2. **Customer ID**: Get customerId from auth context instead of placeholders
3. **Order Context**: Create context to manage order/line IDs across screens
4. **Real-time Updates**: Consider WebSocket integration for live updates
5. **Offline Support**: Add offline storage with React Query persistence

