import express from "express";

import {
  getPendingPaymentOrders,
  paymentSlipUpload,
  uploadPaymentSlip,
  verifyPayment,
} from "../controllers/paymentController.js";

const router = express.Router();

router.get("/payments", getPendingPaymentOrders);
router.post("/payment-slip", paymentSlipUpload.single("paymentSlip"), uploadPaymentSlip);
router.post("/verify-payment", verifyPayment);

export default router;
