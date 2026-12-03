import {
  BadgeCheck,
  Boxes,
  CreditCard,
  Heart,
  Package,
  PanelsTopLeft,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  TicketPercent,
} from "lucide-react";
import DependencyBadge from "./DependencyBadge.jsx";
import { normalizeModuleOptions } from "./ModuleOptionField.jsx";

const icons = {
  ShieldCheck,
  Package,
  ShoppingCart,
  ClipboardList: Boxes,
  CreditCard,
  PanelsTopLeft,
  Star,
  TicketPercent,
  Heart,
  Search,
};

export default function ModuleCard({
  module,
  selected,
  autoAdded,
  unavailable,
  canConfigure,
  onToggle,
  onOptions,
}) {
  const Icon = icons[module.icon] || Boxes;
  const disabled = unavailable || autoAdded;
  const dependencies = Array.isArray(module.dependsOn || module.dependencies)
    ? module.dependsOn || module.dependencies
    : [];
  const options = normalizeModuleOptions(module.options);

  return (
    <article className={`module-select-card${selected ? " is-selected" : ""}${unavailable ? " is-unavailable" : ""}`}>
      <div className="module-card-top">
        <span className="module-card-icon"><Icon size={18} /></span>
        {autoAdded ? (
          <DependencyBadge type="auto" label="Auto added" />
        ) : selected ? (
          <DependencyBadge type="selected" label="Selected" />
        ) : unavailable ? (
          <DependencyBadge type="unavailable" label="Unavailable" />
        ) : null}
      </div>
      <h3>{module.name}</h3>
      <p>{module.description}</p>
      {unavailable && <small className="unavailable-reason">{module.unavailableReason || "Not supported by the current module catalogue."}</small>}
      {dependencies.length > 0 && (
        <small className="module-dependencies">
          Requires: {dependencies.map((dependency) => typeof dependency === "string" ? dependency : dependency.name || dependency.id).join(", ")}
        </small>
      )}
      {autoAdded && module.reason && <small className="dependency-reason">Added because {module.reason}</small>}
      <div className="module-card-actions">
        {options.length > 0 && (
          <button type="button" className="text-button" onClick={() => onOptions(module)} disabled={!canConfigure}>
            Configure options
          </button>
        )}
        {autoAdded ? (
          <span className="auto-added-lock"><BadgeCheck size={14} /> Required dependency</span>
        ) : (
          <button
            type="button"
            className={selected ? "module-toggle selected" : "module-toggle"}
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onToggle(module)}
          >
            {selected ? "Selected" : unavailable ? "Unavailable" : "Add module"}
          </button>
        )}
      </div>
    </article>
  );
}
