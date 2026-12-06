// Summary tiles for records that can be active or inactive.
export const activeSummary = (label, icon) => (rows) => [
  { label, icon, value: rows.length },
  { label: 'Active', icon: 'check', value: rows.filter((r) => r.is_active).length },
  { label: 'Inactive', icon: 'pause', value: rows.filter((r) => !r.is_active).length },
];
