import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/orders", label: "Orders" },
  { to: "/payments", label: "Payments" },
];

const Sidebar = () => (
  <aside className="w-full rounded-[28px] border border-white/10 bg-slate-950/70 p-5 shadow-soft backdrop-blur lg:w-72">
    <div className="mb-8">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand">Sales Automation</p>
      <h1 className="mt-3 text-2xl font-bold text-white">WhatsApp SaaS</h1>
      <p className="mt-2 text-sm text-slate-400">
        Convert chats into verified orders and printable waybills.
      </p>
    </div>

    <nav className="space-y-2">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `block rounded-2xl px-4 py-3 text-sm font-medium transition ${
              isActive
                ? "bg-brand text-slate-950"
                : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>

    <div className="mt-8 rounded-3xl border border-amber-400/15 bg-amber-400/10 p-4">
      <p className="text-sm font-semibold text-amber-200">Operations flow</p>
      <p className="mt-2 text-sm leading-6 text-amber-50/80">
        Chat, confirm order, collect slip, verify, ship, print waybill.
      </p>
    </div>
  </aside>
);

export default Sidebar;
