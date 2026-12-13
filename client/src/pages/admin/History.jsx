import { useRef, useState } from 'react';
import { api } from '../../api/api.js';
import useLoad from '../../api/useLoad.js';
import { downloadCsv, toCsv } from '../../csv.js';
import Icon from '../../components/Icon.jsx';
import DataTable from '../../components/DataTable.jsx';
import Loading from '../../components/Loading.jsx';
import FormField from '../../components/FormField.jsx';
import Message from '../../components/Message.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { dateInManila, formatClass, formatDate, formatTime } from '../../format.js';
import StatusBadge from '../../components/StatusBadge.jsx';

const statuses = ['waiting', 'serving', 'served', 'skipped', 'cancelled'];
const noFilters = { counterId: '', date: '', status: '' };

// The counter a staff member chose on the Staff dashboard, if it is one of theirs.
function chosenCounter(user) {
  let saved = '';
  try { saved = localStorage.getItem(`qw-staff-counter-${user.id}`) || ''; } catch { /* no saved choice */ }
  const mine = user.counter_ids || [];
  if (mine.length === 1) return String(mine[0]);
  return mine.map(String).includes(saved) || (!mine.length && saved) ? saved : '';
}
const timeOrBlank = (text) => (text ? formatTime(text) : '');

const csvColumns = [
  ['Date', (r) => r.queue_date],
  ['Number', (r) => r.code],
  ['Counter', (r) => r.counter_name],
  ['Service', (r) => r.service_name],
  ['Student', (r) => r.student_name],
  ['Student number', (r) => r.student_number],
  ['Course', (r) => r.course],
  ['Section', (r) => r.section],
  ['Status', (r) => r.status],
  ['Served by', (r) => r.served_by_name],
  ['Taken at', (r) => timeOrBlank(r.created_at)],
  ['Called at', (r) => timeOrBlank(r.called_at)],
  ['Served at', (r) => timeOrBlank(r.served_at)],
];

// Two lines in one cell keep the table from getting too wide.
const twoLines = (main, sub) => <>{main}<small className="cell-sub">{sub}</small></>;

const columns = [
  { key: 'queue_date', label: 'Taken', render: (r) => twoLines(formatDate(r.queue_date), formatTime(r.created_at)) },
  { key: 'code', label: 'Number', render: (r) => <b>{r.code}</b> },
  { key: 'counter_name', label: 'Counter and service', render: (r) => twoLines(r.counter_name, r.service_name) },
  { key: 'student_name', label: 'Student', render: (r) => twoLines(r.student_name, formatClass(r)) },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'served_by_name', label: 'Handled by', render: (r) => r.served_by_name || '-' },
];

export default function History() {
  const { user } = useAuth();
  const isStaff = user.role === 'staff';
  const mine = isStaff ? user.counter_ids || [] : [];
  const [filters, setFilters] = useState({ ...noFilters, counterId: isStaff ? chosenCounter(user) : '' });
  const [page, setPage] = useState(1);
  const options = useLoad('/options');
  const { data: loaded, error } = useLoad(`/history?${new URLSearchParams({ ...filters, page })}`);
  // Keep showing the old rows while the next page loads, so the table does not flash.
  const previous = useRef(null);
  if (loaded) previous.current = loaded;
  const data = loaded || previous.current;
  const changeFilters = (next) => { setFilters(next); setPage(1); };
  const change = (name) => (e) => changeFilters({ ...filters, [name]: e.target.value });
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  // Downloads every record that matches the filters, not only the page on screen.
  async function exportCsv() {
    setExporting(true);
    setExportError('');
    try {
      const rows = await api(`/history/export?${new URLSearchParams(filters)}`);
      downloadCsv(`queue-history-${dateInManila()}.csv`, toCsv(csvColumns, rows));
    } catch (err) {
      setExportError(err.message);
    }
    setExporting(false);
  }

  return (
    <>
      <PageHeader title="Queue history">
        {isStaff ? 'Every record of your counters, including your colleagues\' and cancelled numbers.' : 'Find past and current queue records.'}
      </PageHeader>
      <Message text={error || options.error || exportError} />
      <div className="panel filter-card">
        <h2 className="card-title"><span className="card-icon"><Icon name="filter" /></span>Filters</h2>
        <div className="filters">
          <FormField label="Counter" placeholder="All" value={filters.counterId}
            options={(options.data?.counters || []).filter((c) => !mine.length || mine.includes(c.id)).map((c) => ({ value: c.id, label: c.name }))}
            onChange={change('counterId')} />
          <FormField label="Date" type="date" value={filters.date} onChange={change('date')} />
          <FormField label="Status" placeholder="All" value={filters.status}
            options={statuses.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
            onChange={change('status')} />
          <button className="secondary" disabled={!Object.values(filters).some(Boolean)}
            onClick={() => changeFilters(noFilters)}>
            Clear filters
          </button>
        </div>
      </div>
      <section className="card-table">
        <div className="toolbar">
          <div className="toolbar-title">
            <h2>Records</h2>
            {data && <span className="count-pill">{data.total} {data.total === 1 ? 'record' : 'records'}</span>}
          </div>
          <button className="small" disabled={exporting || !data?.total} onClick={exportCsv}>
            <Icon name="download" />{exporting ? 'Preparing…' : 'Download CSV'}
          </button>
        </div>
        {data ? (
          <DataTable columns={columns} rows={data.rows} pageSize={10}
            total={data.total} page={data.page} onPage={setPage}
            emptyText="No records match these filters. Try another date, counter or status." />
        ) : !error && <Loading />}
      </section>
    </>
  );
}
