# 📦 Delivery Checklist - N8N Integration Guide

## Overview
The Delivery Checklist feature uses AI (Gemini Vision) to automatically detect missing or damaged items from delivery photos. When issues are detected, it triggers an n8n workflow to initiate a phone call to the customer.

## Setup Instructions

### 1. Environment Variables
Add these to your `.env` file:

```env
# Existing config
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:3001

# N8N Webhook URL
EXPO_PUBLIC_N8N_WEBHOOK_URL=https://a4tb.app.n8n.cloud/webhook/delivery-issues

# Gemini API Key (optional, defaults to hardcoded key)
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. N8N Workflow Setup

Create a new workflow in n8n with these nodes:

#### Node 1: Webhook Trigger
- **Method**: POST
- **Path**: `/webhook/delivery-issues`
- **Authentication**: None (or add as needed)

Expected payload:
```json
{
  "type": "missing_items_detected",
  "missingItems": ["Item 1", "Item 2"],
  "damagedItems": ["Item 3"],
  "timestamp": "2025-01-15T12:00:00.000Z",
  "customerInfo": {
    "message": "AI agent will call you ASAP regarding missing/damaged items"
  }
}
```

#### Node 2: Process Data
Extract and format the data:
- Missing items count
- Damaged items count
- Timestamp
- Customer phone number (add this to payload as needed)

#### Node 3: AI Call Agent
Connect to your preferred AI calling service:
- **Vapi.ai**
- **Bland.ai**
- **ElevenLabs**
- **Twilio + OpenAI**

Call script template:
```
Hello, this is an automated call from [Company Name].

We've detected an issue with your recent delivery:
- [X] items appear to be missing: [list items]
- [Y] items appear to be damaged: [list items]

A customer service representative will contact you shortly to resolve this issue.
Would you like us to:
1. Send a replacement delivery
2. Issue a refund
3. Speak with a representative now

Please press 1, 2, or 3.
```

#### Node 4: Update Database (Optional)
Log the incident in your database for tracking.

#### Node 5: Send Notification (Optional)
- Email to customer
- SMS confirmation
- Internal Slack/Teams notification

## Flow Example

```mermaid
graph LR
    A[Customer takes delivery photo] --> B[Gemini Vision AI analyzes]
    B --> C{Issues detected?}
    C -->|Yes| D[Trigger n8n webhook]
    C -->|No| E[Mark delivery complete]
    D --> F[AI calls customer]
    F --> G[Log incident]
    F --> H[Send notifications]
```

## Webhook Payload Details

### Request Body
| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Always "missing_items_detected" |
| `missingItems` | string[] | List of missing item names |
| `damagedItems` | string[] | List of damaged item names |
| `timestamp` | string (ISO 8601) | When the issue was detected |
| `customerInfo.message` | string | Standard message for customer |

### Example Request
```bash
curl -X POST https://your-n8n.com/webhook/delivery-issues \
  -H "Content-Type: application/json" \
  -d '{
    "type": "missing_items_detected",
    "missingItems": ["Fresh Tomatoes", "Olive Oil"],
    "damagedItems": ["Mozzarella Cheese"],
    "timestamp": "2025-01-15T12:00:00.000Z",
    "customerInfo": {
      "message": "AI agent will call you ASAP"
    }
  }'
```

## AI Detection Logic

The Gemini Vision AI analyzes the delivery photo and provides:

1. **Items Found** ✅ - Products clearly visible in good condition
2. **Items Missing** ❌ - Expected products not visible in the photo
3. **Items Damaged** ⚠️ - Products visible but appear damaged/poor quality
4. **Confidence Score** (0-100%) - AI's confidence in the assessment
5. **Proposed Action** - Recommended next steps

### AI Prompt Structure
```
Expected delivery items:
- Fresh Tomatoes (Qty: 10)
- Olive Oil (Qty: 5)
- Pasta (Qty: 20)

Analyze and determine:
1. Which items are clearly visible
2. Which items appear missing
3. Which items appear damaged
4. Confidence level (0-100%)
```

## Testing

### Test without n8n
1. Comment out the `triggerN8nWorkflow` call
2. Upload a test image
3. Check console logs for AI analysis results

### Test with n8n
1. Set up n8n webhook with a simple logger node
2. Upload an image with missing items
3. Check n8n execution logs
4. Verify webhook payload format

## Customization

### Add Customer Info to Payload
Update `triggerN8nWorkflow` in `delivery.tsx`:

```typescript
body: JSON.stringify({
  type: 'missing_items_detected',
  missingItems,
  damagedItems,
  timestamp: new Date().toISOString(),
  customerInfo: {
    customerId: selectedProduct?.customerId, // Add this
    phoneNumber: '+1234567890', // Add this
    email: 'customer@example.com', // Add this
    message: 'AI agent will call you ASAP',
  },
}),
```

### Adjust AI Sensitivity
Modify the Gemini prompt in `analyzeDelivery`:

```typescript
const prompt = `
Be STRICT in your assessment. Only mark items as "found" if they are clearly visible and in good condition.
Mark as "missing" if:
- Cannot be seen in the photo
- Quantity seems significantly less than expected
- Item is unclear or obstructed

Mark as "damaged" if:
- Packaging is torn or broken
- Item appears crushed or spoiled
- Quality looks poor
`;
```

## Troubleshooting

### Gemini API 400 Error
- Check API key is valid
- Ensure image is properly base64 encoded
- Verify `inlineData` field uses correct property name (`mimeType`, not `mime_type`)

### N8N Not Triggered
- Check webhook URL is correct
- Verify network connectivity
- Check n8n logs for incoming requests
- Ensure webhook is activated in n8n

### No Items Detected
- Ensure photo is clear and well-lit
- Check AI prompt is properly formatted
- Increase confidence threshold if too sensitive

## Security Notes

⚠️ **Important:**
- Never commit API keys to git
- Use environment variables for sensitive data
- Implement rate limiting on n8n webhook
- Add authentication to webhook if exposed publicly
- Sanitize inputs before processing

## Support

For issues or questions:
- Check n8n execution logs
- Review Gemini API console
- Enable debug logging: `console.log('Gemini Response:', textResponse)`

