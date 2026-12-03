import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  LoaderCircle,
  Palette,
  Store,
  WandSparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DependencyBadge from "../components/DependencyBadge.jsx";
import GenerateProgress from "../components/GenerateProgress.jsx";
import ModuleCard from "../components/ModuleCard.jsx";
import ModuleOptionField, { normalizeModuleOptions, optionId } from "../components/ModuleOptionField.jsx";
import OptionsPanel from "../components/OptionsPanel.jsx";
import WizardStepper from "../components/WizardStepper.jsx";
import Review from "./Review.jsx";
import { developmentPreview } from "../development/fixtures/preview.js";
import { createBuild, resolveBuild, updateBuild } from "../services/buildService.js";
import { getErrorMessage } from "../services/api.js";
import { getModules } from "../services/moduleService.js";
import { generateProject } from "../services/generatorService.js";
import { useBuilderStore } from "../store/builderStore.js";

const steps = ["Basics", "Modules", "Options", "Review", "Generate"];
const stepsCopy = [
  ["Configure your store", "Start with the storefront identity and market."],
  ["Select your modules", "Choose features; the dependency engine will resolve requirements."],
  ["Module options", "Configure the options exposed by your selected modules."],
  ["Review your project", "Inspect the resolved modules, file tree, and environment keys."],
  ["Generate project", "Submit the reviewed configuration to the project generator."],
];

function normalizeTree(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return [value];
  return [];
}

function idOf(module) {
  return module.id || module.key || module.moduleId || module.name;
}

function normalizeErrors(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export default function Builder() {
  const navigate = useNavigate();
  const {
    currentStep,
    storeConfiguration,
    selectedModules,
    resolvedModules,
    autoAddedModules,
    moduleOptions,
    fileTree,
    envKeys,
    resolutionSource,
    dependencyErrors,
    buildId,
    generationStatus,
    generationResult,
    generationError,
    loading,
    setStep,
    updateStoreConfiguration,
    setSelectedModules,
    setModuleOptions,
    setResolution,
    clearResolution,
    setBuildId,
    setLoading,
    setError,
    setGenerationStatus,
    setGenerationResult,
    setGenerationError,
    error,
  } = useBuilderStore();

  const [catalog, setCatalog] = useState([]);
  const [catalogSource, setCatalogSource] = useState("unavailable");
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [optionsModule, setOptionsModule] = useState(null);

  useEffect(() => {
    let active = true;
    getModules()
      .then(({ modules, source }) => {
        if (!active) return;
        setCatalog(modules);
        setCatalogSource(source);
        setCatalogError("");
      })
      .catch((requestError) => {
        if (active) setCatalogError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => { active = false; };
  }, []);

  const selectedModuleDetails = useMemo(
    () => selectedModules.map((id) => catalog.find((module) => idOf(module) === id)).filter(Boolean),
    [selectedModules, catalog],
  );
  const autoAddedIds = useMemo(
    () => new Set(autoAddedModules.map((module) => typeof module === "string" ? module : idOf(module))),
    [autoAddedModules],
  );
  const modulesForCards = useMemo(() => {
    const known = new Set(catalog.map(idOf));
    const unknownResolved = [...resolvedModules, ...autoAddedModules]
      .filter((module) => typeof module === "object" && !known.has(idOf(module)));
    return [...catalog, ...unknownResolved.filter((module, index) =>
      unknownResolved.findIndex((entry) => idOf(entry) === idOf(module)) === index,
    )];
  }, [catalog, resolvedModules, autoAddedModules]);

  function toggleModule(module) {
    const id = idOf(module);
    clearResolution();
    setError(null);
    if (selectedModules.includes(id)) setModuleOptions(id, {});
    setSelectedModules(
      selectedModules.includes(id)
        ? selectedModules.filter((selectedId) => selectedId !== id)
        : [...selectedModules, id],
    );
  }

  function updateConfiguration(event) {
    const { name, value } = event.target;
    updateStoreConfiguration(name, value);
    if (name === "storeName" && value.trim()) setError(null);
  }

  function updateModuleOption(moduleId, option, value) {
    setModuleOptions(moduleId, { ...(moduleOptions[moduleId] || {}), [option]: value });
  }

  async function resolveForReview() {
    if (!selectedModules.length) {
      setError("Select at least one module before reviewing the project.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (!import.meta.env.VITE_API_URL && import.meta.env.DEV) {
        const selected = catalog.filter((module) => selectedModules.includes(idOf(module)));
        setResolution({
          modules: selected,
          autoAddedModules: [],
          fileTree: developmentPreview.fileTree,
          envKeys: developmentPreview.envKeys,
          source: "development-fixture",
          errors: [],
          buildId: null,
        });
        setStep(3);
        return;
      }

      let activeBuildId = buildId;
      const buildPayload = {
        storeConfiguration,
        selectedModules,
        moduleOptions,
      };
      if (!activeBuildId) {
        const created = await createBuild(buildPayload);
        activeBuildId = created.buildId || created.id || created._id;
        if (!activeBuildId) {
          throw new Error("The build API response did not include a build ID.");
        }
        setBuildId(activeBuildId);
      } else {
        await updateBuild(activeBuildId, buildPayload);
      }

      const result = await resolveBuild(activeBuildId, buildPayload);
      const resolved = result.resolvedModules || result.modules || [];
      if (!Array.isArray(resolved)) {
        throw new Error("The resolver response did not include a resolved modules array.");
      }
      setResolution({
        modules: resolved,
        autoAddedModules: result.autoAddedModules || [],
        fileTree: normalizeTree(result.fileTree || result.tree),
        envKeys: result.envKeys || [],
        source: "api",
        errors: normalizeErrors(
          result.dependencyErrors ||
          result.errors ||
          (result.valid === false || result.success === false
            ? result.message || "The selected modules are not compatible."
            : null),
        ),
        buildId: activeBuildId,
      });
      setStep(3);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function submitGeneration() {
    setLoading(true);
    setGenerationStatus("generating");
    setGenerationError(null);
    try {
      const result = await generateProject({
        buildId,
        storeConfiguration,
        selectedModules,
        resolvedModules,
        autoAddedModules,
        moduleOptions,
      });
      const status = String(result.status || "").toLowerCase();
      const confirmed = result.success === true ||
        ["success", "succeeded", "completed", "ready"].includes(status) ||
        Boolean(result.downloadToken || result.token);
      if (!confirmed) {
        throw new Error(result.message || "The backend did not confirm that generation completed.");
      }
      setGenerationResult(result);
      navigate("/success");
    } catch (requestError) {
      setGenerationError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function next() {
    if (currentStep === 0) {
      if (!storeConfiguration.storeName.trim()) {
        setError("Enter a store name to continue.");
        return;
      }
      setError(null);
      setStep(1);
      return;
    }
    if (currentStep === 1) {
      if (!selectedModules.length) {
        setError("Select at least one module to continue.");
        return;
      }
      setError(null);
      setStep(2);
      return;
    }
    if (currentStep === 2) {
      void resolveForReview();
      return;
    }
    if (currentStep === 3) {
      if (dependencyErrors.length) {
        setError("Resolve the dependency issues before generating this project.");
        return;
      }
      setError(null);
      setGenerationStatus("idle");
      setStep(4);
    }
  }

  function previous() {
    setError(null);
    setStep(Math.max(currentStep - 1, 0));
  }

  const [title, description] = stepsCopy[currentStep];

  return (
    <main className="builder-page">
      <div className="builder-wrap">
        <div className="builder-topline">
          <button className="back-home" type="button" onClick={() => navigate("/")}>
            <ArrowLeft size={14} /> Back to home
          </button>
          <span className="draft-indicator"><i /> {buildId ? "SAVED BUILD" : "LOCAL DRAFT"}</span>
        </div>
        <div className="builder-heading">
          <div><span className="eyebrow">BUILDFLOW BUILDER</span><h1>Build your brief.</h1></div>
          <p>Five focused steps. Your choices stay with you as you move through the wizard.</p>
        </div>
        <WizardStepper currentStep={currentStep} onStepSelect={setStep} />

        <section className="wizard-panel">
          <div className="wizard-panel-heading">
            <div>
              <span className="step-counter">STEP 0{currentStep + 1} / 05</span>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          </div>
          {error && <div className="inline-error" role="alert">{error}</div>}

          {currentStep === 0 && (
            <div className="basics-layout">
              <div className="form-grid">
                <label className="field">
                  <span>Store name <b>*</b></span>
                  <input name="storeName" value={storeConfiguration.storeName} onChange={updateConfiguration} maxLength={70} placeholder="e.g. Northstar Goods" />
                </label>
                <label className="field">
                  <span>Currency</span>
                  <select name="currency" value={storeConfiguration.currency} onChange={updateConfiguration}>
                    <option value="USD">USD — US Dollar</option><option value="INR">INR — Indian Rupee</option>
                    <option value="EUR">EUR — Euro</option><option value="GBP">GBP — Pound Sterling</option>
                    <option value="CAD">CAD — Canadian Dollar</option><option value="AUD">AUD — Australian Dollar</option>
                  </select>
                </label>
                <label className="field field-wide">
                  <span>Store description</span>
                  <textarea name="description" rows="3" maxLength={400} value={storeConfiguration.description} onChange={updateConfiguration} placeholder="Describe what you sell and who your customers are." />
                  <small className="field-hint">{storeConfiguration.description.length}/400</small>
                </label>
                <label className="field">
                  <span>Primary color</span>
                  <span className="color-input-wrap">
                    <input type="color" name="primaryColor" value={storeConfiguration.primaryColor} onChange={updateConfiguration} aria-label="Primary store color" />
                    <code>{storeConfiguration.primaryColor.toUpperCase()}</code>
                  </span>
                </label>
                <label className="field">
                  <span>Accent color</span>
                  <span className="color-input-wrap">
                    <input type="color" name="accentColor" value={storeConfiguration.accentColor} onChange={updateConfiguration} aria-label="Store accent color" />
                    <code>{storeConfiguration.accentColor.toUpperCase()}</code>
                  </span>
                </label>
                <label className="field field-wide">
                  <span>Store logo URL (optional)</span>
                  <input type="url" name="logo" value={storeConfiguration.logo} onChange={updateConfiguration} maxLength={500} placeholder="https://example.com/logo.png" />
                </label>
              </div>
              <aside className="store-preview" aria-label="Live storefront theme preview">
                <div className="store-preview-label"><Palette size={13} /> LIVE THEME PREVIEW</div>
                <div className="store-preview-canvas" style={{ "--store-primary": storeConfiguration.primaryColor, "--store-accent": storeConfiguration.accentColor }}>
                  <div className="store-preview-nav"><span>{storeConfiguration.storeName || "Your Store"}</span><span>SHOP&nbsp;&nbsp; ABOUT&nbsp;&nbsp; BAG</span></div>
                  <div className="store-preview-hero"><small>CURATED FOR YOUR EVERYDAY</small><strong>{storeConfiguration.storeName || "A store made for you."}</strong><span>Thoughtful pieces. Considered design.</span><button type="button">SHOP THE COLLECTION <ArrowRight size={12} /></button></div>
                  <div className="store-preview-swatches"><i /><i /><i /></div>
                </div>
                <p>Local preview only. This is not a generated store.</p>
              </aside>
            </div>
          )}

          {currentStep === 1 && (
            <div className="module-step">
              {catalogSource === "development-fixture" && <div className="fixture-banner">Development module catalogue · example data only</div>}
              <div className="module-step-heading">
                <div><span className="eyebrow">MODULE CATALOGUE</span><p>Select the capabilities you want in your project.</p></div>
                <span className="selected-count">{selectedModules.length} selected</span>
              </div>
              {catalogError && <div className="inline-error" role="alert">{catalogError}</div>}
              {catalogLoading ? (
                <div className="loading-state"><LoaderCircle size={18} className="spin" /> Loading module catalogue…</div>
              ) : (
                <div className="module-grid">
                  {modulesForCards.map((module) => {
                    const id = idOf(module);
                    const isAutoAdded = autoAddedIds.has(id);
                    const isSelected = selectedModules.includes(id) || isAutoAdded;
                    return (
                      <ModuleCard
                        key={id}
                        module={module}
                        selected={isSelected}
                        autoAdded={isAutoAdded}
                        unavailable={module.available === false}
                        canConfigure={isSelected}
                        onToggle={toggleModule}
                        onOptions={setOptionsModule}
                      />
                    );
                  })}
                </div>
              )}
              {autoAddedModules.length > 0 && (
                <div className="dependency-info">
                  <span className="notice-mark"><CircleHelp size={13} /></span>
                  <p>Auto-added modules and their reasons are returned by the dependency resolver. The frontend does not calculate dependencies.</p>
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="module-config-step">
              <div className="store-config-summary">
                <span className="module-card-icon"><Store size={17} /></span>
                <div><strong>Store configuration</strong><small>{storeConfiguration.currency} · {storeConfiguration.primaryColor.toUpperCase()} primary · {storeConfiguration.accentColor.toUpperCase()} accent</small></div>
              </div>
              {selectedModuleDetails.length ? selectedModuleDetails.map((module) => {
                const id = idOf(module);
                return (
                  <section className="module-options-card" key={id}>
                    <div className="module-options-title">
                      <div><h3>{module.name}</h3><p>Choose module-specific preferences.</p></div>
                      <DependencyBadge type={autoAddedIds.has(id) ? "auto" : "selected"} label={autoAddedIds.has(id) ? "Auto added" : "Selected"} />
                    </div>
                    {normalizeModuleOptions(module.options).length ? (
                      <div className="module-options-grid">
                        {normalizeModuleOptions(module.options).map((option) => {
                          const optionName = optionId(option);
                          return (
                            <ModuleOptionField
                              key={optionName}
                              option={option}
                              value={moduleOptions[id]?.[optionName]}
                              onChange={(value) => updateModuleOption(id, optionName, value)}
                            />
                          );
                        })}
                      </div>
                    ) : <p className="no-module-options">This module has no configurable options.</p>}
                  </section>
                );
              }) : <div className="empty-modules"><WandSparkles size={20} /><strong>Select modules first</strong><p>Go back to choose modules before setting their options.</p></div>}
              <p className="options-disclaimer">These are configuration preferences; they are not validated or applied until the generator API responds.</p>
            </div>
          )}

          {currentStep === 3 && (
            <Review
              configuration={storeConfiguration}
              modules={resolvedModules}
              autoAddedModules={autoAddedModules}
              moduleOptions={moduleOptions}
              dependencyErrors={dependencyErrors}
              fileTree={fileTree}
              resolutionSource={resolutionSource}
              envKeys={envKeys}
            />
          )}

          {currentStep === 4 && (
            <div className="generate-layout">
              <div className="generate-state">
                <div className="generate-icon"><WandSparkles size={21} /></div>
                <span className="eyebrow">GENERATION</span>
                <h3>Generate your e-commerce project</h3>
                <p>Generation runs only when the configured backend confirms it. No local or simulated ZIP is created.</p>
                <div className="generate-summary">
                  <span>STORE</span><strong>{storeConfiguration.storeName || "Untitled store"}</strong>
                  <span>MODULES</span><strong>{resolvedModules.length || selectedModules.length}</strong>
                  <span>STATUS</span><strong>{generationStatus === "generating" ? "Submitting…" : generationStatus === "succeeded" ? "Complete" : "Not submitted"}</strong>
                </div>
                <button className="button button-primary" type="button" onClick={submitGeneration} disabled={loading || generationStatus === "succeeded"}>
                  {loading ? <><LoaderCircle size={15} className="spin" /> Sending request…</> : <>Generate project <ArrowRight size={15} /></>}
                </button>
                {!import.meta.env.VITE_API_URL && <small className="api-notice">Set VITE_API_URL to the backend URL to enable generation.</small>}
              </div>
              <div className="generate-response">
                <div className="preview-card-heading"><div><span className="eyebrow">GENERATION STATUS</span><h3>Backend progress</h3></div></div>
                {generationStatus === "idle" && <p className="tree-state">The backend will report generation stages after submission.</p>}
                {generationStatus === "generating" && <div className="loading-state"><LoaderCircle size={17} className="spin" /> Waiting for generator response…</div>}
                {generationStatus === "error" && (
                  <div className="inline-error" role="alert">
                    {generationError}
                    <button className="text-button retry-button" type="button" onClick={submitGeneration}>Retry request</button>
                  </div>
                )}
                {generationStatus === "succeeded" && (
                  <>
                    <GenerateProgress
                      status="success"
                      completedStages={generationResult?.completedStages || []}
                      activeStage={generationResult?.stage || null}
                    />
                    <p className="success-note">The backend confirmed the response. Continue to the success page for the download action.</p>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="wizard-footer">
            <button className="button button-quiet" type="button" onClick={previous} disabled={currentStep === 0 || loading}>
              <ArrowLeft size={15} /> Back
            </button>
            {currentStep < 4 ? (
              <button className="button button-primary" type="button" onClick={next} disabled={loading || (currentStep === 1 && catalogLoading) || (currentStep === 3 && dependencyErrors.length > 0)}>
                {loading ? <><LoaderCircle size={15} className="spin" /> Resolving…</> : <>{currentStep === 2 ? "Resolve & review" : currentStep === 3 ? "Continue to generate" : "Continue"} <ArrowRight size={15} /></>}
              </button>
            ) : (
              <button className="button button-secondary" type="button" onClick={() => setStep(3)}>Back to review <Check size={14} /></button>
            )}
          </div>
        </section>
        <p className="builder-footnote">Draft state is held in this browser session. Save and account features require the Member 4 APIs.</p>
      </div>
      {optionsModule && <OptionsPanel module={optionsModule} onClose={() => setOptionsModule(null)} />}
    </main>
  );
}
