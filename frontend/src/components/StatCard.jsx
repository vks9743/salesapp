const StatCard = ({ label, value, accent, active = false, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full rounded-3xl border p-5 text-left transition ${
      active
        ? "border-brand bg-brand/10 shadow-[0_0_0_1px_rgba(20,184,166,0.25)]"
        : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.06]"
    }`}
  >
    <div className={`h-2 w-14 rounded-full ${accent}`} />
    <p className="mt-4 text-sm text-slate-400">{label}</p>
    <p className="mt-2 text-3xl font-bold text-white">{value}</p>
    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
      Click to view details
    </p>
  </button>
);

export default StatCard;
