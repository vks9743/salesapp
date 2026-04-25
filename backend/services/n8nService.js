import axios from "axios";

export const isN8nEnabled = () => Boolean(process.env.N8N_WEBHOOK_URL);

const normalizeN8nResponse = (data = {}) => ({
  intent: data.intent || "general",
  reply:
    data.reply ||
    "Thanks for your message. Please share the product you need and I will help you place the order.",
  customer: {
    name: data.customer?.name || "",
    address: data.customer?.address || "",
    product: data.customer?.product || "",
  },
  orderReady: Boolean(data.orderReady),
  items: Array.isArray(data.items) ? data.items : [],
  total_price: Number(data.total_price) || 0,
});

export const generateN8nSalesReply = async ({ history, message, session, profileName }) => {
  const response = await axios.post(
    process.env.N8N_WEBHOOK_URL,
    {
      phone: session.phone,
      profileName: profileName || "",
      message,
      session: {
        customer_name: session.customer_name,
        address: session.address,
        last_detected_product: session.last_detected_product,
        current_intent: session.current_intent,
        orderConfirmed: session.orderConfirmed,
        collected_fields: session.collected_fields,
      },
      history: history.slice(-10).map((entry) => ({
        role: entry.role,
        content: entry.content,
        intent: entry.intent,
      })),
    },
    {
      timeout: Number(process.env.N8N_TIMEOUT_MS || 25000),
      headers: {
        "Content-Type": "application/json",
        ...(process.env.N8N_WEBHOOK_SECRET
          ? { "x-n8n-secret": process.env.N8N_WEBHOOK_SECRET }
          : {}),
      },
    }
  );

  return normalizeN8nResponse(response.data);
};
