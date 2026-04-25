import { useEffect, useState } from "react";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PaymentTypeBadge from "../components/PaymentTypeBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { fetchDashboardStats, fetchOrders } from "../services/api.js";

const tileConfig = {
  totalOrders: {
    label: "Total Orders",
    accent: "bg-brand",
    description: "All orders captured across WhatsApp and manual dashboard entry.",
  },
  pendingPayments: {
    label: "Pending Payments",
    accent: "bg-amber-400",
    description: "Orders still waiting for payment confirmation or payment review.",
  },
  shippedOrders: {
    label: "Shipped Orders",
    accent: "bg-sky-400",
    description: "Orders already marked as shipped and ready for delivery tracking.",
  },
  revenue: {
    label: "Verified Revenue",
    accent: "bg-emerald-400",
    description: "Revenue from payment-verified, ready-to-ship, and shipped orders.",
  },
};

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTile, setActiveTile] = useState("totalOrders");
  const [filters, setFilters] = useState({
    search: "",
    startDate: "",
    endDate: "",
    sortBy: "newest",
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        setError("");
        const [statsData, ordersData] = await Promise.all([
          fetchDashboardStats(),
          fetchOrders({
            status: "all",
            search: filters.search,
            startDate: filters.startDate,
            endDate: filters.endDate,
            sortBy: filters.sortBy,
          }),
        ]);
        setStats(statsData);
        setOrders(ordersData);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load dashboard stats.");
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [filters]);

  const getDetailOrders = () => {
    if (activeTile === "pendingPayments") {
      return orders.filter((order) => ["pending", "payment_sent"].includes(order.status));
    }

    if (activeTile === "shippedOrders") {
      return orders.filter((order) => order.status === "shipped");
    }

    if (activeTile === "revenue") {
      return orders.filter((order) =>
        ["payment_verified", "ready_to_ship", "shipped"].includes(order.status)
      );
    }

    return orders;
  };

  const detailOrders = getDetailOrders();
  const detailTotal = detailOrders.reduce((sum, order) => sum + Number(order.total_price || 0), 0);

  return (
    <section>
      <PageHeader
        eyebrow="Overview"
        title="Sales operations in one view"
        description="Monitor total orders, payment queues, shipping readiness, verified revenue, and drill into live order details by date."
      />

      {loading && <LoadingSpinner label="Loading dashboard..." />}
      {error && (
        <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      {stats && (
        <>
          <div className="mb-4 grid gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4 md:grid-cols-4">
            <input
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
              placeholder="Search customer, phone, address..."
              value={filters.search}
              onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
            />
            <input
              type="date"
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
              value={filters.startDate}
              onChange={(event) =>
                setFilters((current) => ({ ...current, startDate: event.target.value }))
              }
            />
            <input
              type="date"
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
              value={filters.endDate}
              onChange={(event) => setFilters((current) => ({ ...current, endDate: event.target.value }))}
            />
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
              value={filters.sortBy}
              onChange={(event) => setFilters((current) => ({ ...current, sortBy: event.target.value }))}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount_high">Highest Amount</option>
              <option value="amount_low">Lowest Amount</option>
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={stats.totalOrders}
              accent="bg-brand"
              active={activeTile === "totalOrders"}
              onClick={() => setActiveTile("totalOrders")}
            />
            <StatCard
              label="Pending Payments"
              value={stats.pendingPayments}
              accent="bg-amber-400"
              active={activeTile === "pendingPayments"}
              onClick={() => setActiveTile("pendingPayments")}
            />
            <StatCard
              label="Shipped Orders"
              value={stats.shippedOrders}
              accent="bg-sky-400"
              active={activeTile === "shippedOrders"}
              onClick={() => setActiveTile("shippedOrders")}
            />
            <StatCard
              label="Verified Revenue"
              value={`LKR ${Number(stats.revenue).toFixed(2)}`}
              accent="bg-emerald-400"
              active={activeTile === "revenue"}
              onClick={() => setActiveTile("revenue")}
            />
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand">
                  {tileConfig[activeTile].label}
                </p>
                <h3 className="mt-2 text-2xl font-bold text-white">
                  {detailOrders.length} matching order{detailOrders.length === 1 ? "" : "s"}
                </h3>
                <p className="mt-2 text-sm text-slate-400">{tileConfig[activeTile].description}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Order Value</p>
                <p className="mt-2 text-xl font-bold text-white">LKR {detailTotal.toFixed(2)}</p>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-3xl border border-white/10">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                  <thead className="bg-white/[0.04] text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-medium">Date</th>
                      <th className="px-5 py-4 font-medium">Order</th>
                      <th className="px-5 py-4 font-medium">Phone</th>
                      <th className="px-5 py-4 font-medium">Payment</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {detailOrders.map((order) => (
                      <tr key={order._id} className="bg-slate-950/30">
                        <td className="px-5 py-4 text-slate-300">{formatDate(order.createdAt)}</td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">{order.customer_name}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            #{String(order._id).slice(-6)} · {order.items?.length || 0} item
                            {(order.items?.length || 0) === 1 ? "" : "s"}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-slate-300">{order.phone}</td>
                        <td className="px-5 py-4">
                          <PaymentTypeBadge paymentType={order.payment_type} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-4 font-medium text-white">
                          LKR {Number(order.total_price).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                    {detailOrders.length === 0 && (
                      <tr>
                        <td colSpan="6" className="px-5 py-12 text-center text-slate-400">
                          No order details are available for this tile yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default DashboardPage;
