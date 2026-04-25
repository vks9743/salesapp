import OpenAI from "openai";

const getClient = () => new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const salesSystemPrompt = `
You are a conversion-focused WhatsApp sales agent for a Sri Lankan ecommerce business.
Your goals:
1. Answer product and price questions clearly.
2. Handle objections confidently but politely.
3. Move the customer toward confirming an order.
4. Once the customer is ready, collect name, address, phone, and product details.
5. After order confirmation, ask the customer to send a payment slip.
6. Keep replies short, warm, and WhatsApp-friendly.

You must always return strict JSON with this shape:
{
  "intent": "product_inquiry | price_request | order_confirmation | objection | payment_followup | general",
  "reply": "assistant reply",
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
}

If information is unavailable, keep empty strings or zero values. Do not include markdown.
`;

export const generateSalesReply = async ({ history, message, session }) => {
  if (!process.env.OPENAI_API_KEY) {
    return {
      intent: "general",
      reply:
        "Thanks for your message. Please share the product you need, and I can help you place the order right away.",
      customer: {
        name: session.customer_name || "",
        address: session.address || "",
        product: session.last_detected_product || "",
      },
      orderReady: false,
      items: [],
      total_price: 0,
    };
  }

  // The model is asked for structured JSON so the rest of the pipeline can
  // reliably create orders and keep collecting missing customer fields.
  const client = getClient();

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    response_format: { type: "json_object" },
    temperature: 0.5,
    messages: [
      { role: "system", content: salesSystemPrompt },
      {
        role: "system",
        content: `Known customer state: ${JSON.stringify({
          phone: session.phone,
          name: session.customer_name,
          address: session.address,
          product: session.last_detected_product,
          orderConfirmed: session.orderConfirmed,
        })}`,
      },
      ...history.slice(-10).map((entry) => ({
        role: entry.role,
        content: entry.content,
      })),
      { role: "user", content: message },
    ],
  });

  return JSON.parse(completion.choices[0].message.content);
};
