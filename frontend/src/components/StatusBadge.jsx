const classMap = {
  pending: "bg-slate-500/15 text-slate-200",
  payment_sent: "bg-amber-400/15 text-amber-200",
  payment_verified: "bg-emerald-500/15 text-emerald-200",
  ready_to_ship: "bg-indigo-500/15 text-indigo-200",
  shipped: "bg-sky-500/15 text-sky-200",
};

const labelMap = {
  pending: "Pending",
  payment_sent: "Payment Sent",
  payment_verified: "Payment Verified",
  ready_to_ship: "Ready To Ship",
  shipped: "Shipped",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      classMap[status] || "bg-white/10 text-white"
    }`}
  >
    {labelMap[status] || status}
  </span>
);

export default StatusBadge;
