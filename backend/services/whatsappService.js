import axios from "axios";

const getWhatsappBaseUrl = () => {
  const version = process.env.WHATSAPP_API_VERSION || "v21.0";
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  return `https://graph.facebook.com/${version}/${phoneId}/messages`;
};

export const sendWhatsAppMessage = async ({ to, text }) => {
  if (!process.env.WHATSAPP_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    return {
      skipped: true,
      message: "WhatsApp credentials are not configured.",
    };
  }

  const response = await axios.post(
    getWhatsappBaseUrl(),
    {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { body: text },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const extractIncomingWhatsAppMessages = (payload) => {
  const entries = payload?.entry || [];
  const messages = [];

  for (const entry of entries) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const contactMap = new Map(
        (value.contacts || []).map((contact) => [contact.wa_id, contact.profile?.name || ""])
      );

      for (const message of value.messages || []) {
        messages.push({
          from: message.from,
          text: message.text?.body || "",
          profileName: contactMap.get(message.from) || "",
          type: message.type,
        });
      }
    }
  }

  return messages;
};
