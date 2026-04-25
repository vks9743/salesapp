# n8n WhatsApp Sales Agent Setup

This project can now delegate chat reply generation to n8n while keeping your existing backend as the source of truth for orders, sessions, payments, and waybills.

## Recommended architecture

1. Meta WhatsApp sends incoming messages to this backend at `POST /api/webhook`
2. The backend normalizes the message and forwards it to your n8n webhook
3. n8n runs the AI sales workflow and returns structured JSON
4. The backend stores chat history, creates orders when `orderReady=true`, and sends the WhatsApp reply back through Meta

## Backend env configuration

Set these values in `backend/.env`:

```env
N8N_WEBHOOK_URL=https://your-n8n-domain/webhook/whatsapp-sales-agent
N8N_WEBHOOK_SECRET=replace_with_a_long_random_secret
N8N_TIMEOUT_MS=25000
```

If `N8N_WEBHOOK_URL` is empty, the app falls back to the built-in OpenAI chatbot.

## n8n workflow nodes

Create a workflow with these nodes in order:

1. `Webhook`
2. `Code`
3. `OpenAI`
4. `Code`
5. `Respond to Webhook`

## Webhook node

- HTTP Method: `POST`
- Path: `whatsapp-sales-agent`
- Authentication: `Header Auth`
- Header name: `x-n8n-secret`
- Header value: the same value you placed in `N8N_WEBHOOK_SECRET`
- Respond: `Using Respond to Webhook node`

The backend sends JSON in this shape:

```json
{
  "phone": "94770000000",
  "profileName": "John",
  "message": "I want to order two bottles",
  "session": {
    "customer_name": "John",
    "address": "",
    "last_detected_product": "Herbal Oil",
    "current_intent": "product_inquiry",
    "orderConfirmed": false,
    "collected_fields": {
      "name": true,
      "address": false,
      "phone": true,
      "product": true
    }
  },
  "history": [
    {
      "role": "user",
      "content": "How much is it?",
      "intent": "price_request"
    }
  ]
}
```

## First Code node

```javascript
const body = $json.body ?? $json;

return [
  {
    json: {
      phone: body.phone,
      profileName: body.profileName || "",
      latestMessage: body.message || "",
      session: body.session || {},
      history: body.history || [],
      systemPrompt: `You are a WhatsApp sales agent for an ecommerce store.
Goals:
- answer product and price questions
- handle objections
- collect name, address, phone, and product
- push the customer toward confirming the order
- after confirmation, ask for payment slip

Return strict JSON only:
{
  "intent": "product_inquiry | price_request | order_confirmation | objection | payment_followup | general",
  "reply": "short WhatsApp reply",
  "customer": {
    "name": "",
    "address": "",
    "product": ""
  },
  "orderReady": false,
  "items": [
    {
      "name": "",
      "quantity": 1,
      "unit_price": 0
    }
  ],
  "total_price": 0
}`
    }
  }
];
```

## OpenAI node

- Use the current OpenAI chat/responses operation available in your n8n version
- Model: `gpt-4o-mini` or your preferred model
- System instruction: `{{ $json.systemPrompt }}`
- User message:

```text
Customer profile name: {{ $json.profileName }}
Session state: {{ JSON.stringify($json.session) }}
Conversation history: {{ JSON.stringify($json.history) }}
Latest message: {{ $json.latestMessage }}
```

If your node version supports JSON output or structured output, enable it.

## Second Code node

```javascript
const raw =
  $json.output_text ||
  $json.text ||
  $json.content ||
  $json.response ||
  $json.message ||
  "{}";

const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;

return [
  {
    json: {
      intent: parsed.intent || "general",
      reply: parsed.reply || "Thanks for your message. Please tell me which product you need.",
      customer: {
        name: parsed.customer?.name || "",
        address: parsed.customer?.address || "",
        product: parsed.customer?.product || ""
      },
      orderReady: Boolean(parsed.orderReady),
      items: Array.isArray(parsed.items) ? parsed.items : [],
      total_price: Number(parsed.total_price) || 0
    }
  }
];
```

## Respond to Webhook node

- Respond With: `JSON`
- Response Body: the output from the previous node

The backend expects this final JSON:

```json
{
  "intent": "order_confirmation",
  "reply": "Great, please confirm your address and send the payment slip after payment.",
  "customer": {
    "name": "John",
    "address": "123 Main Street",
    "product": "Herbal Oil"
  },
  "orderReady": true,
  "items": [
    {
      "name": "Herbal Oil",
      "quantity": 2,
      "unit_price": 3500
    }
  ],
  "total_price": 7000
}
```

## How to activate

1. Save and publish the workflow in n8n
2. Copy the production webhook URL
3. Set `N8N_WEBHOOK_URL` in `backend/.env`
4. Restart the backend

## Notes

- Keep the Meta webhook pointed to your backend, not directly to n8n
- This avoids duplicating order logic in n8n
- You can still use n8n later for follow-up reminders, CRM sync, Google Sheets sync, or admin notifications
