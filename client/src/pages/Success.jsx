import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, Check, LoaderCircle, RotateCcw } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../services/api.js";
import { downloadProject } from "../services/generatorService.js";
import { useBuilderStore } from "../store/builderStore.js";
import GenerateProgress from "../components/GenerateProgress.jsx";

export default function Success() {
  const navigate = useNavigate();
  const { generationStatus, generationResult, storeConfiguration, resetBuilder } = useBuilderStore();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  if (generationStatus !== "succeeded" || !generationResult) return <Navigate to="/builder" replace />;

  async function download() {
    setDownloading(true);
    setError("");
    try {
      const token = generationResult.downloadToken || generationResult.token;
      const blob = await downloadProject(token);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slugify(storeConfiguration.storeName || "generated-store")}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (downloadError) {
      setError(getErrorMessage(downloadError));
    } finally {
      setDownloading(false);
    }
  }

  const hasDownload = Boolean(generationResult.downloadToken || generationResult.token);
  return (
    <main className="success-page">
      <div className="success-card">
        <span className="success-mark"><Check size={25} /></span>
        <span className="eyebrow">BACKEND CONFIRMED</span>
        <h1>Your project is ready.</h1>
        <p>The generator confirmed completion for <strong>{storeConfiguration.storeName || "your store"}</strong>.</p>
        {generationResult.message && <div className="success-message">{generationResult.message}</div>}
        {(generationResult.completedStages || generationResult.stages) && (
          <div className="success-progress">
            <GenerateProgress
              status="success"
              completedStages={generationResult.completedStages || generationResult.stages?.filter((stage) => stage.status === "completed").map((stage) => stage.name) || []}
              activeStage={generationResult.activeStage || generationResult.stages?.find((stage) => stage.status === "in_progress")?.name}
            />
          </div>
        )}
        {hasDownload ? (
          <button className="button button-primary success-download" type="button" onClick={download} disabled={downloading}>
            {downloading ? <><LoaderCircle size={16} className="spin" /> Preparing download…</> : <><ArrowDownToLine size={17} /> Download project ZIP</>}
          </button>
        ) : (
          <div className="inline-error success-no-download">Generation was confirmed, but the response did not include a download token. Contact the backend owner to complete the download contract.</div>
        )}
        {error && <div className="inline-error" role="alert">{error}<button className="text-button retry-button" type="button" onClick={download}>Retry download</button></div>}
        <div className="success-links">
          <button type="button" onClick={() => { resetBuilder(); navigate("/builder"); }}><RotateCcw size={14} /> Build another project</button>
          <Link to="/dashboard"><ArrowLeft size={14} /> Go to dashboard</Link>
        </div>
      </div>
    </main>
  );
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "generated-store";
}
