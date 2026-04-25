import express from "express";

import {
  receiveWebhook,
  sendManualMessage,
  verifyWebhook,
} from "../controllers/webhookController.js";

const router = express.Router();

router.get("/webhook", verifyWebhook);
router.post("/webhook", receiveWebhook);
router.post("/send-message", sendManualMessage);

export default router;
