import useLoad from '../../api/useLoad.js';
import CrudPage from '../../components/CrudPage.jsx';
import Loading from '../../components/Loading.jsx';
import Message from '../../components/Message.jsx';
import ActiveBadge from '../../components/ActiveBadge.jsx';
import { activeSummary } from '../../utils.js';

const statusOptions = [{ value: 1, label: 'Active' }, { value: 0, label: 'Inactive' }];

export default function ServiceTypes() {
  const { data, error } = useLoad('/options');
  if (!data) return error ? <Message text={error} /> : <Loading />;

  const counterName = (id) => data.counters.find((c) => c.id === id)?.name || '';

  return (
    <CrudPage
      title="Service types"
      description="What students can request at each counter."
      noun="service"
      path="/admin/service-types"
      nameKey="name"
      summary={activeSummary('Total services', 'tag')}
      searchText={(r) => `${r.name} ${counterName(r.counter_id)}`}
      emptyForm={{ counter_id: '', name: '', is_active: '1' }}
      fields={[
        { name: 'counter_id', label: 'Counter',
          options: data.counters.map((c) => ({ value: c.id, label: c.name })) },
        { name: 'name', label: 'Name', maxLength: 80 },
        { name: 'is_active', label: 'Status', options: statusOptions },
      ]}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <b>{r.name}</b> },
        { key: 'counter_id', label: 'Counter', render: (r) => counterName(r.counter_id) },
        { key: 'is_active', label: 'Status', render: (r) => <ActiveBadge active={r.is_active} /> },
      ]}
    />
  );
}
