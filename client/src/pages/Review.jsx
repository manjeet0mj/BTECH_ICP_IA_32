import BuildSummary from "../components/BuildSummary.jsx";
import EnvKeysList from "../components/EnvKeysList.jsx";
import FileTree from "../components/FileTree.jsx";

export default function Review({
  configuration,
  modules,
  autoAddedModules,
  moduleOptions,
  dependencyErrors,
  fileTree,
  resolutionSource,
  envKeys,
}) {
  return (
    <div className="review-layout">
      {dependencyErrors.length > 0 && (
        <div className="inline-error dependency-error-block" role="alert">
          <strong>Dependency issues need attention</strong>
          {dependencyErrors.map((item, index) => (
            <p key={index}>{typeof item === "string" ? item : item.message || JSON.stringify(item)}</p>
          ))}
        </div>
      )}
      <BuildSummary
        configuration={configuration}
        modules={modules}
        autoAddedModules={autoAddedModules}
        moduleOptions={moduleOptions}
      />
      <div className="preview-card">
        <div className="preview-card-heading">
          <div><span className="eyebrow">PROJECT FILES</span><h3>Resolved file tree</h3></div>
          <span className="preview-unavailable">
            {resolutionSource === "api" ? "FROM API" : resolutionSource === "development-fixture" ? "FIXTURE" : "WAITING FOR RESOLVER"}
          </span>
        </div>
        <FileTree tree={fileTree || []} source={resolutionSource} />
      </div>
      <div className="preview-card">
        <div className="preview-card-heading"><div><span className="eyebrow">ENVIRONMENT</span><h3>Required keys</h3></div></div>
        <EnvKeysList keys={envKeys} source={resolutionSource} />
      </div>
    </div>
  );
}
