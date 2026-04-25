import multer from "multer";

import Order from "../models/Order.js";
import { uploadPaymentSlipBuffer } from "../services/cloudinaryService.js";
import asyncHandler from "../utils/asyncHandler.js";

const storage = multer.memoryStorage();
export const paymentSlipUpload = multer({ storage });

const buildDateFilter = (startDate, endDate) => {
  if (!startDate && !endDate) {
    return null;
  }

  const filter = {};
  if (startDate) {
    filter.$gte = new Date(`${startDate}T00:00:00.000Z`);
  }

  if (endDate) {
    filter.$lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  return filter;
};

export const uploadPaymentSlip = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId || !req.file) {
    throw Object.assign(new Error("orderId and payment slip file are required."), {
      statusCode: 400,
    });
  }

  const upload = await uploadPaymentSlipBuffer(req.file.buffer, req.file.originalname);
  const order = await Order.findByIdAndUpdate(
    orderId,
    {
      payment_slip_url: upload.secure_url,
      status: "payment_sent",
    },
    { new: true }
  );

  if (!order) {
    throw Object.assign(new Error("Order not found."), { statusCode: 404 });
  }

  res.json(order);
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, approved, note = "" } = req.body;

  if (!orderId || typeof approved !== "boolean") {
    throw Object.assign(new Error("orderId and approved are required."), {
      statusCode: 400,
    });
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw Object.assign(new Error("Order not found."), { statusCode: 404 });
  }

  order.status = approved ? "payment_verified" : "pending";
  order.payment_reviewer_note = note;
  await order.save();

  res.json(order);
});

export const getPendingPaymentOrders = asyncHandler(async (req, res) => {
  const { search, paymentType, startDate, endDate, sortBy = "latest_review" } = req.query;
  const filter = {
    payment_type: { $in: ["bank_payment", "card_payment"] },
    status: { $in: ["payment_sent", "pending"] },
  };

  if (paymentType && paymentType !== "all") {
    filter.payment_type = paymentType;
  }

  const dateFilter = buildDateFilter(startDate, endDate);
  if (dateFilter) {
    filter.createdAt = dateFilter;
  }

  if (search) {
    const query = new RegExp(search, "i");
    filter.$or = [
      { customer_name: query },
      { phone: query },
      { address: query },
      { "items.name": query },
    ];
  }

  const sortMap = {
    latest_review: { updatedAt: -1 },
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    amount_high: { total_price: -1, createdAt: -1 },
    amount_low: { total_price: 1, createdAt: -1 },
  };

  const orders = await Order.find(filter).sort(sortMap[sortBy] || sortMap.latest_review);

  res.json(orders);
});
