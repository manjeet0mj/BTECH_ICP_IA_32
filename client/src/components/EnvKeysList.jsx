import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function EnvKeysList({ keys = [], source = "api" }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const keyNames = keys.map((key) => typeof key === "string" ? key : key.name || key.key || key.envKey).filter(Boolean);

  async function copyKeys() {
    try {
      await navigator.clipboard.writeText(keyNames.map((key) => `${key}=`).join("\n"));
      setCopied(true);
      setError("");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setError("Clipboard access was denied. Select and copy the keys manually.");
    }
  }

  if (!keyNames.length) return <div className="tree-state">Environment keys will appear after dependency resolution.</div>;

  return (
    <div className="env-keys">
      {source === "development-fixture" && <div className="fixture-banner">Illustrative development fixture</div>}
      <div className="env-key-heading">
        <span>Required environment variables</span>
        <button type="button" className="icon-text-button" onClick={copyKeys} aria-label="Copy environment variable names">
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>{keyNames.map((key) => `${key}=`).join("\n")}</pre>
      {error && <small className="field-error" role="alert">{error}</small>}
    </div>
  );
}
