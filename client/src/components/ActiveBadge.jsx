export default function ActiveBadge({ active, offLabel = 'Inactive' }) {
  return <span className={active ? 'badge served' : 'badge off'}>{active ? 'Active' : offLabel}</span>;
}
