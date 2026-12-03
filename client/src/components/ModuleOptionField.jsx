const labels = {
  jwt: "JWT authentication",
  roles: "Role-based access",
  categories: "Categories",
  variants: "Product variants",
  stock: "Stock management",
  guestCart: "Guest cart",
  persistentCart: "Persistent cart",
  tracking: "Order tracking",
  statuses: "Order statuses",
  provider: "Payment provider",
  razorpay: "Razorpay",
  stripe: "Stripe",
  testMode: "Test mode",
  ratings: "Enable ratings",
  moderation: "Review moderation",
};

export function normalizeModuleOptions(options) {
  if (Array.isArray(options)) return options;
  if (options && typeof options === "object") {
    return Object.entries(options).map(([id, definition]) =>
      typeof definition === "object" ? { id, ...definition } : { id, label: labels[id] || id, type: "checkbox" },
    );
  }
  return [];
}

export function optionId(option) {
  return typeof option === "string" ? option : option.id || option.key || option.name;
}

export default function ModuleOptionField({ option, value, onChange }) {
  const id = optionId(option);
  const definition = typeof option === "string" ? { id } : option;
  const label = definition.label || labels[id] || id;
  const type = definition.type || "checkbox";
  const choices = definition.choices || definition.values || [];

  if (type === "select") {
    return (
      <label className="field module-option-field">
        <span>{label}</span>
        <select value={value || ""} onChange={(event) => onChange(event.target.value)} required={definition.required}>
          {!definition.required && <option value="">Choose an option</option>}
          {choices.map((choice) => {
            const choiceValue = typeof choice === "string" ? choice : choice.value;
            const choiceLabel = typeof choice === "string" ? labels[choice] || choice : choice.label || choice.value;
            return <option key={choiceValue} value={choiceValue}>{choiceLabel}</option>;
          })}
        </select>
      </label>
    );
  }

  if (type === "text" || type === "number") {
    return (
      <label className="field module-option-field">
        <span>{label}</span>
        <input
          type={type}
          value={value ?? ""}
          min={definition.min}
          max={definition.max}
          placeholder={definition.placeholder}
          onChange={(event) => onChange(type === "number" ? Number(event.target.value) : event.target.value)}
        />
      </label>
    );
  }

  return (
    <label className="option-row compact">
      <span><strong>{label}</strong><small>{definition.description || "This preference is passed to the generator."}</small></span>
      <input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}
