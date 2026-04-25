import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const fetchDashboardStats = async () => {
  const { data } = await api.get("/dashboard/stats");
  return data;
};

export const fetchOrders = async (params = {}) => {
  const { data } = await api.get("/orders", { params });
  return data;
};

export const createOrder = async (payload) => {
  const { data } = await api.post("/create-order", payload);
  return data;
};

export const updateOrderStatus = async (orderId, status) => {
  const { data } = await api.post("/orders/status", { orderId, status });
  return data;
};

export const fetchPaymentOrders = async () => {
  const { data } = await api.get("/payments");
  return data;
};

export const fetchFilteredPaymentOrders = async (params = {}) => {
  const { data } = await api.get("/payments", { params });
  return data;
};

export const verifyPayment = async (orderId, approved, note = "") => {
  const { data } = await api.post("/verify-payment", { orderId, approved, note });
  return data;
};

export const uploadPaymentSlip = async (orderId, file) => {
  const formData = new FormData();
  formData.append("orderId", orderId);
  formData.append("paymentSlip", file);

  const { data } = await api.post("/payment-slip", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

export const generateWaybill = async (orderId) => {
  const response = await api.post(
    "/generate-waybill",
    { orderId },
    {
      responseType: "blob",
    }
  );

  return response.data;
};

export default api;
