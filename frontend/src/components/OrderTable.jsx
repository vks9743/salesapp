import PaymentTypeBadge from "./PaymentTypeBadge.jsx";
import StatusBadge from "./StatusBadge.jsx";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));

const OrderTable = ({
  orders,
  onWaybill,
  onPrintWaybill,
  onStatusChange,
  onSlipUploadSelect,
  busyOrderId,
}) => (
  <div className="overflow-hidden rounded-3xl border border-white/10">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-white/10 text-left text-sm">
        <thead className="bg-white/[0.04] text-slate-400">
          <tr>
            <th className="px-5 py-4 font-medium">Date</th>
            <th className="px-5 py-4 font-medium">Customer</th>
            <th className="px-5 py-4 font-medium">Phone</th>
            <th className="px-5 py-4 font-medium">Payment</th>
            <th className="px-5 py-4 font-medium">Total</th>
            <th className="px-5 py-4 font-medium">Status</th>
            <th className="px-5 py-4 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {orders.map((order) => (
            <tr key={order._id} className="bg-slate-950/30">
              <td className="px-5 py-4 text-slate-300">
                <p>{formatDate(order.createdAt)}</p>
                <p className="mt-1 text-xs text-slate-500">#{String(order._id).slice(-6)}</p>
              </td>
              <td className="px-5 py-4">
                <p className="font-semibold text-white">{order.customer_name}</p>
                <p className="mt-1 text-xs text-slate-400">{order.address}</p>
              </td>
              <td className="px-5 py-4 text-slate-300">{order.phone}</td>
              <td className="px-5 py-4">
                <PaymentTypeBadge paymentType={order.payment_type} />
              </td>
              <td className="px-5 py-4 text-slate-300">LKR {Number(order.total_price).toFixed(2)}</td>
              <td className="px-5 py-4">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onWaybill(order._id)}
                    className="rounded-full bg-brand px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-teal-300"
                  >
                    Generate Waybill
                  </button>
                  <button
                    type="button"
                    onClick={() => onPrintWaybill(order._id)}
                    className="rounded-full bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                  >
                    Print Waybill
                  </button>
                  <button
                    type="button"
                    disabled={order.payment_type === "cod"}
                    onClick={() => onSlipUploadSelect(order)}
                    className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Upload Slip
                  </button>
                  <button
                    type="button"
                    disabled={
                      busyOrderId === order._id ||
                      order.status === "shipped" ||
                      (order.status !== "payment_verified" && order.status !== "ready_to_ship")
                    }
                    onClick={() =>
                      onStatusChange(
                        order._id,
                        order.status === "payment_verified" ? "ready_to_ship" : "shipped"
                      )
                    }
                    className="rounded-full bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 disabled:opacity-40"
                  >
                    {order.status === "payment_verified" ? "Ready To Ship" : "Mark Shipped"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan="7" className="px-5 py-12 text-center text-slate-400">
                No orders found for this filter.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default OrderTable;
