import { api, requireApiUrl, unwrapResponse } from "./api.js";

export async function generateProject(payload) {
  requireApiUrl();
  const { data } = await api.post("/api/v1/generate", payload);
  return unwrapResponse(data);
}

export async function downloadProject(token) {
  requireApiUrl();
  if (!token) throw new Error("The generation response did not include a download token.");

  const { data } = await api.get(
    `/api/v1/download/${encodeURIComponent(token)}`,
    { responseType: "blob" },
  );
  return data;
}
