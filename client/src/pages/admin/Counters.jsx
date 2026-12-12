import CrudPage from '../../components/CrudPage.jsx';
import ActiveBadge from '../../components/ActiveBadge.jsx';
import { activeSummary } from '../../utils.js';

const statusOptions = [{ value: 1, label: 'Active' }, { value: 0, label: 'Inactive' }];

export default function Counters() {
  return (
    <CrudPage
      title="Counters"
      description="The service windows students can queue for."
      welcome
      noun="counter"
      path="/admin/counters"
      nameKey="name"
      summary={activeSummary('Total counters', 'window')}
      searchText={(r) => `${r.name} ${r.prefix}`}
      emptyForm={{ name: '', prefix: '', is_active: '1' }}
      fields={[
        { name: 'name', label: 'Name', maxLength: 50, placeholder: 'Counter name' },
        { name: 'prefix', label: 'Prefix (one letter)', maxLength: 1, pattern: '[A-Za-z]',
          title: 'One letter from A to Z', placeholder: 'Starts each queue number' },
        { name: 'is_active', label: 'Status', options: statusOptions },
      ]}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <b>{r.name}</b> },
        { key: 'prefix', label: 'Prefix', render: (r) => <span className="chip">{r.prefix}</span> },
        { key: 'is_active', label: 'Status', render: (r) => <ActiveBadge active={r.is_active} /> },
      ]}
    />
  );
}
