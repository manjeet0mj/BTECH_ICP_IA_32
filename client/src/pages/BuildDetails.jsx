import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, Pencil, Trash2, Copy } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useBuilderStore } from "../store/builderStore.js";
import { getBuild } from "../services/buildService.js";
import { getErrorMessage } from "../services/api.js";

export default function BuildDetails() {
  const { buildId } = useParams();
  const navigate = useNavigate();
  const hydrateBuild = useBuilderStore((state) => state.hydrateBuild);
  const [build, setBuild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setBuild(await getBuild(buildId));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [buildId]);

  function editBuild() {
    hydrateBuild({ ...build, id: build.id || build._id || buildId });
    navigate("/builder");
  }

  return (
    <div className="build-details-page">
      <Link to="/dashboard" className="back-home"><ArrowLeft size={14} /> Back to builds</Link>
      {loading ? (
        <div className="dashboard-state"><LoaderCircle size={18} className="spin" /> Loading saved build…</div>
      ) : error ? (
        <div className="dashboard-state dashboard-error"><div><strong>Couldn’t load this build</strong><p>{error}</p><button className="text-button" type="button" onClick={() => void load()}>Try again</button></div></div>
      ) : (
        <section className="build-details-card">
          <div className="dashboard-heading">
            <div><span className="eyebrow">SAVED CONFIGURATION</span><h1>{build.storeConfiguration?.storeName || build.storeName || build.name || "Untitled store"}</h1><p>Review or edit the configuration returned by the builds API.</p></div>
            <button type="button" className="button button-primary" onClick={editBuild}><Pencil size={14} /> Edit build</button>
          </div>
          <dl className="summary-list">
            <div><dt>Status</dt><dd>{build.status || "Draft"}</dd></div>
            <div><dt>Created</dt><dd>{formatDate(build.createdAt)}</dd></div>
            <div><dt>Currency</dt><dd>{build.storeConfiguration?.currency || build.configuration?.currency || "Not set"}</dd></div>
            <div><dt>Modules</dt><dd>{(build.selectedModules || build.modules || []).map((module) => typeof module === "string" ? module : module.name || module.id).join(", ") || "None"}</dd></div>
          </dl>
          <div className="unsupported-actions">
            <span>Duplicate and delete actions are unavailable until their API routes are defined.</span>
            <button className="icon-text-button" type="button" disabled title="No duplicate endpoint is defined"><Copy size={13} /> Duplicate</button>
            <button className="icon-text-button" type="button" disabled title="No delete endpoint is defined"><Trash2 size={13} /> Delete</button>
          </div>
        </section>
      )}
    </div>
  );
}

function formatDate(value) {
  if (!value) return "Not provided";
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "Not provided" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}
