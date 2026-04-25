import express from "express";

import {
  createOrder,
  generateWaybill,
  getOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/create-order", createOrder);
router.get("/orders", getOrders);
router.post("/orders/status", updateOrderStatus);
router.post("/generate-waybill", generateWaybill);

export default router;
