import { api, requireApiUrl, unwrapResponse } from "./api.js";

function confirmAuthResponse(data) {
  const result = unwrapResponse(data);
  if (result?.success === false || result?.error) {
    throw new Error(result.message || result.error || "Authentication was rejected.");
  }
  return result;
}

export async function registerAccount(payload) {
  requireApiUrl();
  const { data } = await api.post("/api/v1/auth/register", payload);
  return confirmAuthResponse(data);
}

export async function loginAccount(payload) {
  requireApiUrl();
  const { data } = await api.post("/api/v1/auth/login", payload);
  return confirmAuthResponse(data);
}
