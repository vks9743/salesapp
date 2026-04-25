const classMap = {
  cod: "bg-violet-500/15 text-violet-200",
  bank_payment: "bg-amber-500/15 text-amber-200",
  card_payment: "bg-cyan-500/15 text-cyan-200",
};

const labelMap = {
  cod: "COD",
  bank_payment: "Bank Payment",
  card_payment: "Card Payment",
};

const PaymentTypeBadge = ({ paymentType }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      classMap[paymentType] || "bg-white/10 text-white"
    }`}
  >
    {labelMap[paymentType] || paymentType}
  </span>
);

export default PaymentTypeBadge;
