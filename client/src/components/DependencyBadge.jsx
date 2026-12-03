export default function DependencyBadge({ type, label }) {
  return <span className={`dependency-badge dependency-${type}`}>{label}</span>;
}
