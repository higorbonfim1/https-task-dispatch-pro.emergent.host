import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE_URL = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getErrorMessage = (error, fallback = "Algo deu errado") => {
  return error?.response?.data?.detail || fallback;
};

export const fetchDashboardMetrics = async () => {
  const { data } = await api.get("/dashboard/metrics");
  return data;
};

export const fetchCustomers = async () => {
  const { data } = await api.get("/customers");
  return data;
};

export const createCustomer = async (payload) => {
  const { data } = await api.post("/customers", payload);
  return data;
};

export const fetchDevices = async (customerId) => {
  const params = customerId ? { customer_id: customerId } : undefined;
  const { data } = await api.get("/devices", { params });
  return data;
};

export const createDevice = async (payload) => {
  const { data } = await api.post("/devices", payload);
  return data;
};

export const fetchServiceOrders = async (status, search) => {
  const params = {
    ...(status && status !== "Todos" ? { status } : {}),
    ...(search ? { search } : {}),
  };
  const { data } = await api.get("/service-orders", { params });
  return data;
};

export const createServiceOrder = async (payload) => {
  const { data } = await api.post("/service-orders", payload);
  return data;
};

export const updateServiceOrder = async (orderId, payload) => {
  const { data } = await api.patch(`/service-orders/${orderId}`, payload);
  return data;
};

export const deleteServiceOrder = async (orderId) => {
  const { data } = await api.delete(`/service-orders/${orderId}`);
  return data;
};
