import { useEffect, useState } from 'react';
import { api } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useLoad from '../../api/useLoad.js';
import DataTable from '../../components/DataTable.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import Greeting from '../../components/Greeting.jsx';
import Picker from '../../components/Picker.jsx';
import Loading from '../../components/Loading.jsx';
import Icon from '../../components/Icon.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Stat from '../../components/Stat.jsx';
import Ticket from '../../components/Ticket.jsx';
import Message from '../../components/Message.jsx';
import { formatClass, formatTime } from '../../format.js';
import StatusBadge from '../../components/StatusBadge.jsx';

const columns = [
  { key: 'code', label: 'Number', render: (row) => <b>{row.code}</b> },
  { key: 'student_name', label: 'Student' },
  // Lets staff compare with the school ID at the counter.
  { key: 'student_number', label: 'Student number', render: (row) => row.student_number || 'Not set' },
  { key: 'course', label: 'Course and section', render: formatClass },
  { key: 'service_name', label: 'Service' },
  { key: 'created_at', label: 'Taken at', render: (row) => formatTime(row.created_at) },
  { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
];

export default function StaffDashboard() {
  const options = useLoad('/options');
  const { user } = useAuth();
  const assigned = user.counter_ids || []; // empty means this staff member can use any counter
  // Starts on the counter chosen last time (kept when going to History and back).
  const [counterId, setCounterId] = useState(() => {
    if (assigned.length === 1) return String(assigned[0]);
    let saved = '';
    try { saved = localStorage.getItem(`qw-staff-counter-${user.id}`) || ''; } catch { /* no saved choice */ }
    return !assigned.length || assigned.map(String).includes(saved) ? saved : '';
  });
  const queue = useLoad(counterId && `/staff/counters/${counterId}/queue`, 5000);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [skipping, setSkipping] = useState(null); // the entry waiting for "are you sure?"

  async function run(path, method, body) {
    setBusy(true);
    setActionError('');
    try {
      await api(path, { method, body });
    } catch (err) {
      setActionError(err.message);
    }
    await queue.reload();
    setBusy(false);
  }

  const rows = queue.data || [];
  const current = rows.find((row) => row.status === 'serving');
  const finish = (status) => run(`/staff/entries/${current.id}`, 'PATCH', { status });

  const waiting = rows.filter((row) => row.status === 'waiting');

  const counters = (options.data?.counters || []).filter((c) => !assigned.length || assigned.includes(c.id));
  const counter = counters.find((c) => String(c.id) === counterId);
  // With only one counter to choose from, it is picked automatically (and shown, locked).
  const onlyOne = counters.length === 1;
  useEffect(() => {
    if (onlyOne && !counterId) setCounterId(String(counters[0].id));
  }, [onlyOne, counterId, counters]);
  // A saved counter that no longer exists (deleted or made inactive) is dropped.
  useEffect(() => {
    if (counterId && options.data && !counter) setCounterId('');
  }, [counterId, options.data, counter]);
  const intro = !counterId
    ? (onlyOne ? 'Loading your counter…' : 'Choose your counter to see its line.')
    : !queue.data ? 'Loading the line…'
      : `${counter?.name || 'Your'} counter: ${waiting.length ? `${waiting.length} waiting` : 'no one is waiting'}${current ? `, ${current.code} is being served.` : '.'}`;

  return (
    <>
      <PageHeader title="Staff dashboard">
        {counterId
          ? `${counter ? `${counter.name} counter. ` : ''}Call students in order.`
          : 'Choose your counter, then call students in order.'}
      </PageHeader>
      <Message text={options.error || queue.error || actionError} />
      <Greeting name={user.full_name}>{intro}</Greeting>
      {/* Everyone sees this step. With only one counter it is already chosen and locked. */}
      {counters.length > 0 && (
        <fieldset className="st-card staff-counter" disabled={busy}>
          <legend><span className="st-step">1</span>{onlyOne ? 'Your counter' : 'Choose your counter'}</legend>
          <Picker placeholder="Choose a counter" title="Choose your counter" badge={counter?.prefix}
            locked={onlyOne}
            subtitle={`${counters.length} available`}
            items={counters.map((c) => ({ id: c.id, name: c.name, badge: c.prefix }))}
            value={counterId} onChange={(id) => {
              setCounterId(id);
              setActionError('');
              // History opens on the counter chosen here.
              try { localStorage.setItem(`qw-staff-counter-${user.id}`, String(id)); } catch { /* the choice just is not remembered */ }
            }} />
        </fieldset>
      )}

      {!counterId && <p className="panel empty muted">Choose a counter to see today's line.</p>}
      {counterId && !queue.data && !queue.error && <Loading />}
      {counterId && queue.data && (
        <>
          <div className="split staff-split">
            {current ? (
              <Ticket code={current.code} title="Now serving"
                subtitle={`${current.student_name} (${formatClass(current)}), ${current.service_name}`}>
                <div className="actions center-row">
                  <button disabled={busy} onClick={() => finish('served')}><Icon name="check" />Mark served</button>
                  <button className="danger" disabled={busy} onClick={() => setSkipping(current)}>Skip</button>
                </div>
              </Ticket>
            ) : (
              <div className="panel empty call-card">
                <span className="card-icon big"><Icon name="people" /></span>
                <h2>No one is being served</h2>
                <p className="muted">{waiting.length ? 'Ready for the next student.' : 'No one is waiting.'}</p>
                <button disabled={busy || !waiting.length}
                  onClick={() => run(`/staff/counters/${counterId}/call-next`, 'POST')}>
                  <Icon name="people" />{waiting.length ? `Call ${waiting[0].code}` : 'Call next'}
                </button>
              </div>
            )}
            <aside className="board up-next">
              <Stat label="Waiting now" value={waiting.length} />
              <h2>Up next</h2>
              {waiting.length ? (
                <ol>
                  {waiting.slice(0, 4).map((row) => (
                    <li key={row.id}><b>{row.code}</b><span>{row.student_name}</span></li>
                  ))}
                </ol>
              ) : <p className="soft">No one is waiting.</p>}
            </aside>
          </div>
          <section className="card-table">
            <div className="toolbar">
              <h2>Today's line</h2>
              <span className="muted">{rows.length} {rows.length === 1 ? 'entry' : 'entries'}</span>
            </div>
            <DataTable columns={columns} rows={rows} emptyText="No one is waiting." />
          </section>
        </>
      )}
      <p className="st-reminder">
        <Icon name="clock" />
        <span>Numbers are called in the order they were taken. This page refreshes by itself every few seconds.</span>
      </p>
      <ConfirmDialog open={Boolean(skipping)} title={`Skip ${skipping?.code || ''}?`} icon="skip" tone="warning"
        message="The student will lose this place in line." confirmLabel="Skip student"
        onCancel={() => setSkipping(null)}
        onConfirm={() => {
          setSkipping(null);
          run(`/staff/entries/${skipping.id}`, 'PATCH', { status: 'skipped' });
        }} />
    </>
  );
}
