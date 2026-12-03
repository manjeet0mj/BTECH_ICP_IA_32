import { Check, Circle, LoaderCircle, X } from "lucide-react";

const stages = [
  "Validating configuration",
  "Resolving dependencies",
  "Rendering templates",
  "Merging project files",
  "Creating ZIP archive",
  "Ready to download",
];

export default function GenerateProgress({ status, completedStages = [], activeStage = null, error = null }) {
  if (status === "idle") return null;

  return (
    <ol className="generation-stages" aria-label="Generation progress" aria-live="polite">
      {stages.map((stage, index) => {
        const complete = completedStages.includes(stage);
        const active = activeStage === stage;
        const failed = status === "error" && active;
        const Icon = failed ? X : complete ? Check : active ? LoaderCircle : Circle;
        return (
          <li className={`${complete ? "stage-complete" : ""}${active ? " stage-active" : ""}${failed ? " stage-failed" : ""}`} key={stage}>
            <span className="stage-icon"><Icon size={14} /></span>
            <span>{stage}</span>
            {active && <small>{failed ? error : "In progress"}</small>}
          </li>
        );
      })}
    </ol>
  );
}
