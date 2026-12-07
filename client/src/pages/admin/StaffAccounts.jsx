import useLoad from '../../api/useLoad.js';
import ActiveBadge from '../../components/ActiveBadge.jsx';
import Avatar from '../../components/Avatar.jsx';
import CrudPage from '../../components/CrudPage.jsx';
import Loading from '../../components/Loading.jsx';
import Message from '../../components/Message.jsx';

const statusOptions = [{ value: 1, label: 'Active' }, { value: 0, label: 'Blocked' }];

export default function StaffAccounts() {
  const { data, error } = useLoad('/options');
  if (!data) return error ? <Message text={error} /> : <Loading />;

  const counterName = (id) => data.counters.find((c) => c.id === id)?.name || 'All counters';

  return (
    <>
      <CrudPage
        title="Staff accounts"
        description="People who can call and serve students."
        noun="staff"
        path="/admin/staff"
        nameKey="full_name"
        summary={(rows) => [
          { label: 'Staff accounts', icon: 'people', value: rows.length },
          { label: 'Blocked', icon: 'pause', value: rows.filter((r) => !r.is_active).length },
        ]}
        searchText={(r) => `${r.full_name} ${r.username} ${counterName(r.counter_id)}`}
        emptyForm={{ full_name: '', username: '', password: '', counter_id: '0', is_active: '1' }}
        fields={[
          { name: 'full_name', label: 'Full name', maxLength: 100 },
          { name: 'username', label: 'Username', maxLength: 50, autoComplete: 'off' },
          { name: 'password', label: 'Password (leave blank when editing to keep it)',
            type: 'password', minLength: 8, autoComplete: 'new-password' },
          { name: 'counter_id', label: 'Assigned counter',
            options: [{ value: 0, label: 'All counters' },
              ...data.counters.map((c) => ({ value: c.id, label: c.name }))] },
          { name: 'is_active', label: 'Status', options: statusOptions },
        ]}
        columns={[
          { key: 'full_name', label: 'Full name', render: (r) => (
            <span className="person"><Avatar name={r.full_name} />{r.full_name}</span>
          ) },
          { key: 'username', label: 'Username' },
          { key: 'counter_id', label: 'Counter', render: (r) => counterName(r.counter_id) },
          { key: 'is_active', label: 'Status',
            render: (r) => <ActiveBadge active={r.is_active} offLabel="Blocked" /> },
        ]}
      />
    </>
  );
}
