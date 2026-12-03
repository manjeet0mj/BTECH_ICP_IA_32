import { useEffect, useState } from "react";
import { ArrowRight, Boxes, CircleAlert, LoaderCircle, Plus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../services/api.js";
import { getMyBuilds } from "../services/buildService.js";

function getBuildName(build) {
  return build.storeConfiguration?.storeName || build.storeName || build.name || "Untitled store";
}

export default function Dashboard() {
  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBuilds() {
    setLoading(true);
    setError("");
    try {
      const result = await getMyBuilds();
      if (!Array.isArray(result)) throw new Error("The builds API response did not contain a builds array.");
      setBuilds(result);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadBuilds(); }, []);

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div><span className="eyebrow">YOUR WORKSPACE</span><h1>Overview</h1><p>Your saved e-commerce project configurations.</p></div>
        <Link className="button button-primary" to="/builder"><Plus size={16} /> New build</Link>
      </div>
      <section className="dashboard-stats">
        <article className="stat-card"><span>Total builds</span><strong>{loading ? "—" : builds.length}</strong><small>Saved configurations</small></article>
        <article className="stat-card"><span>Recent builds</span><strong>{loading ? "—" : builds.filter((build) => isRecent(build.updatedAt || build.createdAt)).length}</strong><small>Updated in the last 30 days</small></article>
        <article className="stat-card"><span>Last generated project</span><strong className="stat-project">{builds.find((build) => build.status === "completed") ? getBuildName(builds.find((build) => build.status === "completed")) : "—"}</strong><small>Backend-reported completed builds</small></article>
      </section>
      <section className="dashboard-builds" id="builds">
        <div className="dashboard-section-heading"><div><h2>My builds</h2><p>Open a saved configuration to continue working.</p></div><button className="icon-text-button" type="button" onClick={() => void loadBuilds()} disabled={loading}><RefreshCw size={14} /> Refresh</button></div>
        {loading ? (
          <div className="dashboard-state"><LoaderCircle size={18} className="spin" /> Loading builds…</div>
        ) : error ? (
          <div className="dashboard-state dashboard-error"><CircleAlert size={18} /><div><strong>Couldn’t load your builds</strong><p>{error}</p><button className="text-button" type="button" onClick={() => void loadBuilds()}>Try again</button></div></div>
        ) : builds.length ? (
          <div className="build-list">
            {builds.map((build) => (
              <article className="build-row" key={build._id || build.id}>
                <span className="build-row-icon"><Boxes size={17} /></span>
                <div className="build-row-main"><strong>{getBuildName(build)}</strong><small>{(build.selectedModules || build.modules || []).length} modules · Updated {formatDate(build.updatedAt || build.createdAt)}</small></div>
                <span className={`build-status status-${build.status || "draft"}`}>{build.status || "Draft"}</span>
                <Link className="icon-text-button" to={`/dashboard/builds/${encodeURIComponent(build._id || build.id)}`}>Open <ArrowRight size={14} /></Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty">
            <span className="empty-icon"><Boxes size={20} /></span><h3>No saved builds yet</h3>
            <p>Create a project brief and save it with your account to find it here.</p>
            <Link className="button button-secondary" to="/builder">Create your first build <ArrowRight size={14} /></Link>
          </div>
        )}
      </section>
      <section className="dashboard-settings" id="settings">
        <h2>Workspace settings</h2>
        <p>Account settings are not included in the currently proposed Member 4 API contract.</p>
      </section>
    </div>
  );
}

function isRecent(dateValue) {
  if (!dateValue) return false;
  const date = new Date(dateValue);
  return !Number.isNaN(date.valueOf()) && Date.now() - date.valueOf() < 30 * 24 * 60 * 60 * 1000;
}

function formatDate(dateValue) {
  if (!dateValue) return "date unavailable";
  const date = new Date(dateValue);
  return Number.isNaN(date.valueOf()) ? "date unavailable" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}
