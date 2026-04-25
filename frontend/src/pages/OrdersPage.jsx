import { useEffect, useState } from "react";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import OrderTable from "../components/OrderTable.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { createOrder, fetchOrders, generateWaybill, updateOrderStatus, uploadPaymentSlip } from "../services/api.js";

const initialOrderForm = {
  customer_name: "",
  phone: "",
  address: "",
  product_name: "",
  quantity: 1,
  unit_price: 0,
  payment_type: "bank_payment",
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [slipFile, setSlipFile] = useState(null);
  const [orderForm, setOrderForm] = useState(initialOrderForm);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchOrders({
        status: statusFilter,
        paymentType: paymentTypeFilter,
        search: searchTerm,
        startDate,
        endDate,
        sortBy,
      });
      setOrders(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, paymentTypeFilter, searchTerm, startDate, endDate, sortBy]);

  const openWaybillWindow = (blob, shouldPrint = false) => {
    const fileUrl = URL.createObjectURL(blob);
    const popup = window.open(fileUrl, "_blank", "noopener,noreferrer");

    if (popup && shouldPrint) {
      popup.addEventListener("load", () => popup.print(), { once: true });
    }
  };

  const handleWaybill = async (orderId, shouldPrint = false) => {
    try {
      setBusyOrderId(orderId);
      const blob = await generateWaybill(orderId);
      openWaybillWindow(blob, shouldPrint);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to generate waybill.");
    } finally {
      setBusyOrderId("");
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      setBusyOrderId(orderId);
      setMessage("");
      await updateOrderStatus(orderId, status);
      setMessage("Order status updated successfully.");
      await loadOrders();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to update order status.");
    } finally {
      setBusyOrderId("");
    }
  };

  const handleSlipSubmit = async (event) => {
    event.preventDefault();

    if (!selectedOrder || !slipFile) {
      setError("Choose an order and a payment slip image first.");
      return;
    }

    try {
      setBusyOrderId(selectedOrder._id);
      await uploadPaymentSlip(selectedOrder._id, slipFile);
      setMessage("Payment slip uploaded successfully.");
      setSelectedOrder(null);
      setSlipFile(null);
      await loadOrders();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to upload payment slip.");
    } finally {
      setBusyOrderId("");
    }
  };

  const handleCreateOrder = async (event) => {
    event.preventDefault();

    try {
      setSubmittingOrder(true);
      setError("");
      setMessage("");
      await createOrder({
        customer_name: orderForm.customer_name,
        phone: orderForm.phone,
        address: orderForm.address,
        payment_type: orderForm.payment_type,
        items: [
          {
            name: orderForm.product_name,
            quantity: Number(orderForm.quantity),
            unit_price: Number(orderForm.unit_price),
          },
        ],
      });
      setOrderForm(initialOrderForm);
      setMessage("Manual order created successfully.");
      await loadOrders();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to create order.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Orders"
        title="Order management and fulfillment"
        description="Track all orders with date filters, search, payment type, payment verification state, and shipping readiness."
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr,1.7fr]">
        <form onSubmit={handleCreateOrder} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
          <h3 className="text-lg font-semibold text-white">Create Manual Order</h3>
          <div className="mt-4 grid gap-4">
            <input
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="Customer name"
              value={orderForm.customer_name}
              onChange={(event) =>
                setOrderForm((current) => ({ ...current, customer_name: event.target.value }))
              }
              required
            />
            <input
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="Phone"
              value={orderForm.phone}
              onChange={(event) => setOrderForm((current) => ({ ...current, phone: event.target.value }))}
              required
            />
            <textarea
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="Address"
              rows="3"
              value={orderForm.address}
              onChange={(event) => setOrderForm((current) => ({ ...current, address: event.target.value }))}
              required
            />
            <input
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="Product"
              value={orderForm.product_name}
              onChange={(event) =>
                setOrderForm((current) => ({ ...current, product_name: event.target.value }))
              }
              required
            />
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
              value={orderForm.payment_type}
              onChange={(event) =>
                setOrderForm((current) => ({ ...current, payment_type: event.target.value }))
              }
            >
              <option value="bank_payment">Bank Payment</option>
              <option value="card_payment">Card Payment</option>
              <option value="cod">COD</option>
            </select>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="number"
                min="1"
                className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
                placeholder="Quantity"
                value={orderForm.quantity}
                onChange={(event) =>
                  setOrderForm((current) => ({ ...current, quantity: event.target.value }))
                }
                required
              />
              <input
                type="number"
                min="0"
                className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-brand"
                placeholder="Unit price"
                value={orderForm.unit_price}
                onChange={(event) =>
                  setOrderForm((current) => ({ ...current, unit_price: event.target.value }))
                }
                required
              />
            </div>
            <button
              type="submit"
              disabled={submittingOrder}
              className="rounded-2xl bg-brand px-4 py-3 font-semibold text-slate-950 transition hover:bg-teal-300 disabled:opacity-60"
            >
              {submittingOrder ? "Creating..." : "Create Order"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4 lg:grid-cols-5">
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
              <option value="cod">COD</option>
            </select>
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none transition focus:border-brand"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount_high">Highest Amount</option>
              <option value="amount_low">Lowest Amount</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {["all", "pending", "payment_sent", "payment_verified", "ready_to_ship", "shipped"].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                  statusFilter === filter
                    ? "bg-brand text-slate-950"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                {filter.replaceAll("_", " ")}
              </button>
            ))}
          </div>

          {loading && <LoadingSpinner label="Loading orders..." />}
          {error && <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
          {message && <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{message}</p>}

          <OrderTable
            orders={orders}
            onWaybill={(orderId) => handleWaybill(orderId, false)}
            onPrintWaybill={(orderId) => handleWaybill(orderId, true)}
            onStatusChange={handleStatusChange}
            onSlipUploadSelect={setSelectedOrder}
            busyOrderId={busyOrderId}
          />
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/75 p-4">
          <form onSubmit={handleSlipSubmit} className="w-full max-w-lg rounded-3xl border border-white/10 bg-panel p-6">
            <h3 className="text-xl font-semibold text-white">Upload Payment Slip</h3>
            <p className="mt-2 text-sm text-slate-400">
              {selectedOrder.customer_name} - {selectedOrder.phone}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Payment Type: {selectedOrder.payment_type?.replaceAll("_", " ")}
            </p>
            <input
              type="file"
              accept="image/*"
              className="mt-5 block w-full rounded-2xl border border-dashed border-white/15 bg-slate-950/50 p-4 text-sm text-slate-300"
              onChange={(event) => setSlipFile(event.target.files?.[0] || null)}
              required
            />
            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                className="rounded-2xl bg-brand px-4 py-3 font-semibold text-slate-950 transition hover:bg-teal-300"
              >
                Upload Slip
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedOrder(null);
                  setSlipFile(null);
                }}
                className="rounded-2xl bg-white/10 px-4 py-3 font-semibold text-white transition hover:bg-white/20"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

export default OrdersPage;
