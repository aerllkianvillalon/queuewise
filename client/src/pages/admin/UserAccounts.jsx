import useLoad from '../../api/useLoad.js';
import ActiveBadge from '../../components/ActiveBadge.jsx';
import Avatar from '../../components/Avatar.jsx';
import CounterChecks from '../../components/CounterChecks.jsx';
import CrudPage from '../../components/CrudPage.jsx';
import Loading from '../../components/Loading.jsx';
import Message from '../../components/Message.jsx';

const statusOptions = [{ value: 1, label: 'Active' }, { value: 0, label: 'Blocked' }];
const typeOptions = [{ value: 'student', label: 'Student' }, { value: 'staff', label: 'Staff' }];

export default function UserAccounts() {
  const { data, error } = useLoad('/options');
  if (!data) return error ? <Message text={error} /> : <Loading />;

  // No counters chosen means the staff member can work at every counter.
  const counterNames = (ids) => (ids.length
    ? ids.map((id) => data.counters.find((c) => c.id === id)?.name).filter(Boolean).join(', ')
    : 'All counters');
  const details = (r) => (r.role === 'student'
    ? `${r.student_number} · ${r.course} ${r.section}`
    : counterNames(r.counter_ids));

  // The form changes with the account type: students have class details, staff have a counter.
  const fields = (form, editing) => [
    { name: 'role', label: 'Account type', options: typeOptions, disabled: Boolean(editing),
      hint: editing ? 'The account type cannot be changed.' : undefined },
    { name: 'full_name', label: 'Full name', maxLength: 100, placeholder: 'e.g. Juan Dela Cruz' },
    { name: 'username', label: 'Username', maxLength: 50, autoComplete: 'off' },
    ...(form.role === 'student' ? [
      { name: 'student_number', label: 'Student number', maxLength: 20, autoComplete: 'off',
        placeholder: 'e.g. 2024-00123' },
      { name: 'course', label: 'Course', maxLength: 50, placeholder: 'e.g. BSIT' },
      { name: 'section', label: 'Section', maxLength: 20, placeholder: 'e.g. 2A' },
    ] : [
      { name: 'counter_ids',
        custom: (value, onChange) => (
          <CounterChecks label="Counters" counters={data.counters} value={value} onChange={onChange}
            hint="Pick one or more counters, or leave on All counters." />
        ) },
    ]),
    { name: 'password', label: editing ? 'New password' : 'Password', type: 'password', minLength: 8,
      autoComplete: 'new-password',
      hint: editing ? 'Leave blank to keep the current password. Type a new one to reset it.'
        : '8 to 72 characters.' },
    { name: 'is_active', label: 'Status', options: statusOptions },
  ];

  return (
    <CrudPage
      title="User accounts"
      description="Add, edit or block student and staff accounts, and reset their passwords."
      noun="account"
      path="/admin/users"
      nameKey="full_name"
      summary={(rows) => [
        { label: 'Students', icon: 'people', value: rows.filter((r) => r.role === 'student').length },
        { label: 'Staff', icon: 'window', value: rows.filter((r) => r.role === 'staff').length },
        { label: 'Blocked', icon: 'pause', value: rows.filter((r) => !r.is_active).length },
      ]}
      deleteInfo={{
        usagePath: (r) => `/admin/users/${r.id}/usage`,
        describe: (r, n) => (r.role === 'student'
          ? {
            title: 'Delete account and history?',
            message: `${r.full_name} has ${n} queue ${n === 1 ? 'record' : 'records'}. Deleting this account also permanently deletes them. History, reports and wait-time estimates will change. This cannot be undone. To keep the history, cancel and set Status to Blocked instead.`,
            confirmLabel: 'Delete account and history',
          }
          : {
            title: 'Delete this staff account?',
            message: `${r.full_name} served ${n} queue ${n === 1 ? 'record' : 'records'}. The account will be deleted. Those records stay in the history, because they belong to the students. This cannot be undone.`,
            confirmLabel: 'Delete account',
          }),
      }}
      tabs={{ key: 'role', options: [['', 'All'], ['student', 'Students'], ['staff', 'Staff']] }}
      searchText={(r) => `${r.full_name} ${r.username} ${r.role} ${details(r)}`}
      emptyForm={{
        role: 'student', full_name: '', username: '', student_number: '', course: '', section: '',
        counter_ids: [], password: '', is_active: '1',
      }}
      fields={fields}
      columns={[
        { key: 'full_name', label: 'Name', render: (r) => (
          <span className="person">
            <Avatar name={r.full_name} />
            <span>{r.full_name}<small className="sub">@{r.username}</small></span>
          </span>
        ) },
        { key: 'role', label: 'Type and details', render: (r) => (
          <span>
            <span className={`badge type-${r.role}`}>{r.role}</span>
            <small className="sub">{details(r)}</small>
          </span>
        ) },
        { key: 'is_active', label: 'Status',
          render: (r) => <ActiveBadge active={r.is_active} offLabel="Blocked" /> },
      ]}
    />
  );
}
