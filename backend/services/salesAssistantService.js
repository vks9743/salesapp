import ChatSession from "../models/ChatSession.js";
import Order from "../models/Order.js";
import { generateN8nSalesReply, isN8nEnabled } from "./n8nService.js";
import { generateSalesReply } from "./openaiService.js";

const patchSessionFromAI = (session, aiResult, profileName) => {
  const customer = aiResult.customer || {};

  if (!session.customer_name && profileName) {
    session.customer_name = profileName;
    session.collected_fields.name = true;
  }

  if (customer.name) {
    session.customer_name = customer.name;
    session.collected_fields.name = true;
  }

  if (customer.address) {
    session.address = customer.address;
    session.collected_fields.address = true;
  }

  if (customer.product) {
    session.last_detected_product = customer.product;
    session.collected_fields.product = true;
  }

  session.current_intent = aiResult.intent || "general";
  session.orderConfirmed = Boolean(aiResult.orderReady);
};

const buildFallbackItems = (session) => [
  {
    name: session.last_detected_product || "Custom order",
    quantity: 1,
    unit_price: 0,
  },
];

export const processIncomingMessage = async ({ phone, message, profileName }) => {
  let session = await ChatSession.findOne({ phone });

  if (!session) {
    session = await ChatSession.create({
      phone,
      customer_name: profileName || "",
      collected_fields: {
        name: Boolean(profileName),
        address: false,
        phone: true,
        product: false,
      },
    });
  }

  session.messages.push({
    role: "user",
    content: message,
    intent: session.current_intent || "general",
  });

  const aiResult = isN8nEnabled()
    ? await generateN8nSalesReply({
        history: session.messages,
        message,
        session,
        profileName,
      })
    : await generateSalesReply({
        history: session.messages,
        message,
        session,
      });

  patchSessionFromAI(session, aiResult, profileName);

  session.messages.push({
    role: "assistant",
    content: aiResult.reply,
    intent: aiResult.intent || "general",
  });

  await session.save();

  let createdOrder = null;
  if (aiResult.orderReady && session.customer_name && session.address) {
    // Prevent duplicate open orders when the customer repeats confirmation messages.
    const existingOpenOrder = await Order.findOne({
      phone,
      status: { $in: ["pending", "payment_sent"] },
    }).sort({ createdAt: -1 });

    if (!existingOpenOrder) {
      const items =
        Array.isArray(aiResult.items) && aiResult.items.length > 0
          ? aiResult.items
          : buildFallbackItems(session);

      const total =
        Number(aiResult.total_price) ||
        items.reduce((sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 1), 0);

      createdOrder = await Order.create({
        customer_name: session.customer_name,
        phone,
        address: session.address,
        items,
        total_price: total,
        payment_type: "bank_payment",
        status: "payment_sent",
        source: "whatsapp",
      });
    }
  }

  return {
    reply: aiResult.reply,
    intent: aiResult.intent || "general",
    order: createdOrder,
  };
};
