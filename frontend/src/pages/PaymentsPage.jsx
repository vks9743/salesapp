import { useEffect, useState } from "react";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PaymentTypeBadge from "../components/PaymentTypeBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { fetchFilteredPaymentOrders, verifyPayment } from "../services/api.js";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));

const PaymentsPage = () => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("latest_review");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busyOrderId, setBusyOrderId] = useState("");

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchFilteredPaymentOrders({
        search: searchTerm,
        paymentType: paymentTypeFilter,
        startDate,
        endDate,
        sortBy,
      });
      setOrders(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load payment verification queue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [searchTerm, paymentTypeFilter, startDate, endDate, sortBy]);

  const handleVerification = async (orderId, approved) => {
    try {
      setBusyOrderId(orderId);
      setFeedback("");
      await verifyPayment(orderId, approved);
      setFeedback(approved ? "Payment approved successfully." : "Payment rejected and reset to pending.");
      await loadPayments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to verify payment.");
    } finally {
      setBusyOrderId("");
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Verification"
        title="Review uploaded payment slips"
        description="Approve or reject bank and card payments, filter by date, and push verified orders into the next shipping step."
      />

      <div className="mb-4 grid gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4 lg:grid-cols-5">
        <input
          className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
          placeholder="Search customer, phone, address..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <input
          type="date"
          className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
        <input
          type="date"
          className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
        />
        <select
          className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
          value={paymentTypeFilter}
          onChange={(event) => setPaymentTypeFilter(event.target.value)}
        >
          <option value="all">All Payment Types</option>
          <option value="bank_payment">Bank Payment</option>
          <option value="card_payment">Card Payment</option>
        </select>
        <select
          className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="latest_review">Latest Review</option>
          <option value="newest">Newest Orders</option>
          <option value="oldest">Oldest Orders</option>
          <option value="amount_high">Highest Amount</option>
          <option value="amount_low">Lowest Amount</option>
        </select>
      </div>

      {loading && <LoadingSpinner label="Loading payment slips..." />}
      {error && <p className="mb-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {feedback && <p className="mb-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{feedback}</p>}

      <div className="grid gap-4 xl:grid-cols-2">
        {orders.map((order) => (
          <article key={order._id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
            {order.payment_slip_url ? (
              <img
                src={order.payment_slip_url}
                alt={`Payment slip for ${order.customer_name}`}
                className="h-72 w-full object-cover"
              />
            ) : (
              <div className="flex h-72 items-center justify-center bg-slate-950/40 text-sm text-slate-400">
                No slip uploaded.
              </div>
            )}
            <div className="p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">{order.customer_name}</h3>
                  <p className="mt-1 text-sm text-slate-400">{order.phone}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <PaymentTypeBadge paymentType={order.payment_type} />
                <span className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  {formatDate(order.createdAt)}
                </span>
              </div>
              <p className="mt-4 text-sm text-slate-300">{order.address}</p>
              <p className="mt-3 text-sm text-slate-400">
                Total: <span className="font-semibold text-white">LKR {Number(order.total_price).toFixed(2)}</span>
              </p>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  disabled={busyOrderId === order._id}
                  onClick={() => handleVerification(order._id, true)}
                  className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busyOrderId === order._id}
                  onClick={() => handleVerification(order._id, false)}
                  className="rounded-2xl bg-rose-500/15 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </div>
          </article>
        ))}

        {!loading && orders.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-12 text-center text-slate-400">
            No payment slips waiting for review.
          </div>
        )}
      </div>
    </section>
  );
};

export default PaymentsPage;
