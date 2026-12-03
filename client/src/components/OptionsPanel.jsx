import { useBuilderStore } from "../store/builderStore.js";
import ModuleOptionField, { normalizeModuleOptions, optionId } from "./ModuleOptionField.jsx";

export default function OptionsPanel({ module, onClose }) {
  const { moduleOptions, setModuleOptions } = useBuilderStore();
  const moduleId = module.id || module.moduleId || module.name;
  const values = moduleOptions[moduleId] || {};

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="options-modal" role="dialog" aria-modal="true" aria-labelledby="module-options-title">
        <div className="modal-heading">
          <div><span className="eyebrow">MODULE CONFIGURATION</span><h2 id="module-options-title">{module.name}</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close module options">×</button>
        </div>
        <p className="modal-description">Choose the options to include in this module.</p>
        <div className="module-options-list">
          {normalizeModuleOptions(module.options).map((option) => {
            const id = optionId(option);
            return (
              <ModuleOptionField
                key={id}
                option={option}
                value={values[id]}
                onChange={(value) => setModuleOptions(moduleId, { ...values, [id]: value })}
              />
            );
          })}
        </div>
        <div className="modal-actions"><button className="button button-primary" type="button" onClick={onClose}>Done</button></div>
      </section>
    </div>
  );
}
