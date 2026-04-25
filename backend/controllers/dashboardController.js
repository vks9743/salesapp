import Order from "../models/Order.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [totalOrders, pendingPayments, shippedOrders, revenueResult] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ["pending", "payment_sent"] } }),
    Order.countDocuments({ status: "shipped" }),
    Order.aggregate([
      {
        $match: {
          status: { $in: ["payment_verified", "ready_to_ship", "shipped"] },
        },
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: "$total_price" },
        },
      },
    ]),
  ]);

  res.json({
    totalOrders,
    pendingPayments,
    shippedOrders,
    revenue: revenueResult[0]?.revenue || 0,
  });
});
