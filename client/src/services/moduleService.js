import { api, requireApiUrl, unwrapResponse } from "./api.js";
import { developmentModules } from "../development/fixtures/modules.js";

export async function getModules() {
  if (!import.meta.env.VITE_API_URL && import.meta.env.DEV) {
    return { modules: developmentModules, source: "development-fixture" };
  }

  requireApiUrl();
  const { data: response } = await api.get("/api/v1/modules");
  const data = unwrapResponse(response);
  const modules = Array.isArray(data) ? data : data.modules;
  if (!Array.isArray(modules)) {
    throw new Error("The module catalogue response did not contain a modules array.");
  }
  return { modules, source: "api" };
}
