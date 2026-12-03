import { api, requireApiUrl, unwrapResponse } from "./api.js";

export async function createBuild(payload) {
  requireApiUrl();
  const { data } = await api.post("/api/v1/builds", payload);
  return unwrapResponse(data);
}

export async function resolveBuild(buildId, payload) {
  requireApiUrl();
  const { data } = await api.post(
    `/api/v1/builds/${encodeURIComponent(buildId)}/resolve`,
    payload,
  );
  return unwrapResponse(data);
}

export async function getMyBuilds() {
  requireApiUrl();
  const { data: response } = await api.get("/api/v1/builds/mine");
  const data = unwrapResponse(response);
  const builds = Array.isArray(data) ? data : data?.builds;
  if (!Array.isArray(builds)) {
    throw new Error("The builds response did not contain a builds array.");
  }
  return builds;
}

export async function getBuild(buildId) {
  requireApiUrl();
  const { data } = await api.get(`/api/v1/builds/${encodeURIComponent(buildId)}`);
  const build = unwrapResponse(data);
  if (!build || typeof build !== "object") {
    throw new Error("The build response did not contain a build object.");
  }
  return build;
}

export async function updateBuild(buildId, payload) {
  requireApiUrl();
  const { data } = await api.patch(
    `/api/v1/builds/${encodeURIComponent(buildId)}`,
    payload,
  );
  return unwrapResponse(data);
}
