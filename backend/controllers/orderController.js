import Order from "../models/Order.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildWaybillPdf } from "../services/waybillService.js";

const parseItems = (items = []) =>
  items.map((item) => ({
    name: item.name,
    quantity: Number(item.quantity) || 1,
    unit_price: Number(item.unit_price) || 0,
  }));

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

export const createOrder = asyncHandler(async (req, res) => {
  const { customer_name, phone, address, items = [], total_price, payment_type = "bank_payment" } = req.body;

  if (!customer_name || !phone || !address || items.length === 0) {
    throw Object.assign(
      new Error("customer_name, phone, address, and at least one item are required."),
      { statusCode: 400 }
    );
  }

  const normalizedItems = parseItems(items);
  const computedTotal =
    Number(total_price) ||
    normalizedItems.reduce(
      (sum, item) => sum + Number(item.unit_price) * Number(item.quantity),
      0
    );

  const order = await Order.create({
    customer_name,
    phone,
    address,
    items: normalizedItems,
    total_price: computedTotal,
    payment_type,
    status: payment_type === "cod" ? "ready_to_ship" : "pending",
    source: "dashboard",
  });

  res.status(201).json(order);
});

export const getOrders = asyncHandler(async (req, res) => {
  const { status, search, paymentType, startDate, endDate, sortBy = "newest" } = req.query;
  const filter = {};

  if (status && status !== "all") {
    if (status === "paid") {
      filter.status = { $in: ["payment_sent", "payment_verified", "ready_to_ship"] };
    } else {
      filter.status = status;
    }
  }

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
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    amount_high: { total_price: -1, createdAt: -1 },
    amount_low: { total_price: 1, createdAt: -1 },
  };

  const orders = await Order.find(filter).sort(sortMap[sortBy] || sortMap.newest);
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId, status } = req.body;

  const validStatuses = ["pending", "payment_sent", "payment_verified", "ready_to_ship", "shipped"];
  if (!orderId || !validStatuses.includes(status)) {
    throw Object.assign(new Error("Valid orderId and status are required."), {
      statusCode: 400,
    });
  }

  const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true });

  if (!order) {
    throw Object.assign(new Error("Order not found."), { statusCode: 404 });
  }

  res.json(order);
});

export const generateWaybill = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    throw Object.assign(new Error("orderId is required."), {
      statusCode: 400,
    });
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw Object.assign(new Error("Order not found."), { statusCode: 404 });
  }

  const pdfBuffer = buildWaybillPdf(order);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="waybill-${order._id}.pdf"`
  );
  res.send(Buffer.from(pdfBuffer));
});
