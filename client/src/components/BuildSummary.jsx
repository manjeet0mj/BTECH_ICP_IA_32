import DependencyBadge from "./DependencyBadge.jsx";

function moduleName(module) {
  return typeof module === "string" ? module : module.name || module.title || module.id || module.moduleId || "Unnamed module";
}

export default function BuildSummary({ configuration, modules, autoAddedModules, moduleOptions }) {
  const autoAddedIds = new Set(
    autoAddedModules.map((module) => typeof module === "string" ? module : module.id || module.moduleId || module.name),
  );

  return (
    <section className="summary-card" aria-labelledby="summary-title">
      <div className="summary-heading">
        <div><span className="eyebrow">YOUR PROJECT</span><h3 id="summary-title">{configuration.storeName || "Untitled store"}</h3></div>
        <span className="status-pill">Review</span>
      </div>
      <dl className="summary-list">
        <div><dt>Store description</dt><dd>{configuration.description || "Not provided"}</dd></div>
        <div><dt>Currency</dt><dd>{configuration.currency}</dd></div>
        <div><dt>Brand colors</dt><dd><span className="summary-color" style={{ backgroundColor: configuration.primaryColor }} />{configuration.primaryColor.toUpperCase()} <span className="summary-color" style={{ backgroundColor: configuration.accentColor }} />{configuration.accentColor.toUpperCase()}</dd></div>
        <div><dt>Logo</dt><dd>{configuration.logo || "Not provided"}</dd></div>
      </dl>
      <div className="summary-modules">
        <span className="eyebrow">RESOLVED MODULES</span>
        {modules.length ? (
          <ul>
            {modules.map((module, index) => {
              const name = moduleName(module);
              const id = typeof module === "string" ? module : module.id || module.moduleId || module.name;
              const auto = autoAddedIds.has(id) || Boolean(module.autoAdded);
              return (
                <li key={`${id}-${index}`}>
                  <span>{name}{auto && (module.reason || autoAddedModules.find((dependency) => typeof dependency === "object" && (dependency.id === id || dependency.moduleId === id))?.reason) && <small className="summary-reason">Added because {module.reason || autoAddedModules.find((dependency) => typeof dependency === "object" && (dependency.id === id || dependency.moduleId === id)).reason}</small>}</span>
                  <DependencyBadge type={auto ? "auto" : "selected"} label={auto ? "Auto added" : "Selected"} />
                </li>
              );
            })}
          </ul>
        ) : <p className="summary-empty">No resolved modules returned.</p>}
      </div>
      <div className="summary-modules">
        <span className="eyebrow">MODULE OPTIONS</span>
        {Object.keys(moduleOptions).length ? (
          <ul>
            {Object.entries(moduleOptions).map(([id, values]) => {
              const enabled = Object.entries(values).filter(([, value]) => value).map(([name]) => name);
              return <li key={id}><span>{id}</span><span className="summary-option-values">{enabled.length ? enabled.join(", ") : "No options enabled"}</span></li>;
            })}
          </ul>
        ) : <p className="summary-empty">No module options selected.</p>}
      </div>
    </section>
  );
}
