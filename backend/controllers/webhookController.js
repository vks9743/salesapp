import ChatSession from "../models/ChatSession.js";
import asyncHandler from "../utils/asyncHandler.js";
import { processIncomingMessage } from "../services/salesAssistantService.js";
import {
  extractIncomingWhatsAppMessages,
  sendWhatsAppMessage,
} from "../services/whatsappService.js";

export const verifyWebhook = asyncHandler(async (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    res.status(200).send(challenge);
    return;
  }

  res.sendStatus(403);
});

export const receiveWebhook = asyncHandler(async (req, res) => {
  const messages = extractIncomingWhatsAppMessages(req.body);

  for (const entry of messages) {
    if (!entry.text) {
      continue;
    }

    const result = await processIncomingMessage({
      phone: entry.from,
      message: entry.text,
      profileName: entry.profileName,
    });

    await sendWhatsAppMessage({
      to: entry.from,
      text: result.reply,
    });
  }

  res.json({ success: true });
});

export const sendManualMessage = asyncHandler(async (req, res) => {
  const { phone, text } = req.body;

  if (!phone || !text) {
    throw Object.assign(new Error("phone and text are required."), {
      statusCode: 400,
    });
  }

  const response = await sendWhatsAppMessage({ to: phone, text });

  await ChatSession.findOneAndUpdate(
    { phone },
    {
      $setOnInsert: { phone },
      $push: {
        messages: {
          role: "assistant",
          content: text,
          intent: "manual",
        },
      },
    },
    {
      upsert: true,
      new: true,
    }
  );

  res.json({ success: true, response });
});
