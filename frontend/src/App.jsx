import { Navigate, Route, Routes } from "react-router-dom";

import Sidebar from "./components/Sidebar.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import PaymentsPage from "./pages/PaymentsPage.jsx";

const App = () => (
  <div className="min-h-screen bg-transparent text-slate-100">
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:px-6">
      <Sidebar />
      <main className="min-h-[calc(100vh-3rem)] flex-1 rounded-[28px] border border-white/10 bg-slate-950/55 p-4 shadow-soft backdrop-blur xl:p-6">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
        </Routes>
      </main>
    </div>
  </div>
);

export default App;
