import axios from "axios";

export class ApiConfigurationError extends Error {
  constructor() {
    super("Backend URL is not configured. Set VITE_API_URL to connect the application.");
    this.name = "ApiConfigurationError";
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || undefined,
  withCredentials: true,
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem("buildflow-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function requireApiUrl() {
  if (!import.meta.env.VITE_API_URL) throw new ApiConfigurationError();
}

export function unwrapResponse(data) {
  return data?.data ?? data;
}

export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "The request failed. Please try again."
  );
}
