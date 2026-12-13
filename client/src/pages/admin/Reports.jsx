import { BarElement, CategoryScale, Chart, Legend, LinearScale, Title, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useState } from 'react';
import useLoad from '../../api/useLoad.js';
import { dateInManila, formatDate, formatHour } from '../../format.js';
import Message from '../../components/Message.jsx';
import Loading from '../../components/Loading.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Picker from '../../components/Picker.jsx';
import Icon from '../../components/Icon.jsx';
import Stat from '../../components/Stat.jsx';

Chart.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

// Settings shared by both charts. The heading above each chart is its title.
const chartOptions = (yLabel, legend = false) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: legend } },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, title: { display: true, text: yLabel } },
  },
});

const ranges = [['all', 'All time', 'chart'], ['today', 'Today', 'clock'], ['week', 'Last 7 days', 'hourglass'], ['custom', 'Choose dates', 'calendar']];

// Days in a custom range, counting both ends.
function countDays(from, to) {
  return Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
}

// Quick ranges for "Choose dates". Dates are "YYYY-MM-DD" in UTC+8.
function presets() {
  const today = dateInManila();
  const [year, month] = today.split('-').map(Number);
  const pad = (n) => String(n).padStart(2, '0');
  const lastMonthEnd = new Date(Date.UTC(year, month - 1, 0)); // day 0 = last day of the previous month
  const lastMonthStart = new Date(Date.UTC(year, month - 2, 1));
  const iso = (d) => d.toISOString().slice(0, 10);
  return [
    ['This month', { from: `${year}-${pad(month)}-01`, to: today }],
    ['Last 30 days', { from: dateInManila(29), to: today }],
    ['Last month', { from: iso(lastMonthStart), to: iso(lastMonthEnd) }],
  ];
}

export default function Reports() {
  const options = useLoad('/options');
  const [counterId, setCounterId] = useState('');
  const [range, setRange] = useState('all');
  const [custom, setCustom] = useState({ from: dateInManila(6), to: dateInManila() });

  let dates = {};
  if (range === 'today') dates = { from: dateInManila(), to: dateInManila() };
  if (range === 'week') dates = { from: dateInManila(6), to: dateInManila() }; // includes today
  if (range === 'custom') dates = custom;

  const incomplete = range === 'custom' && !(custom.from && custom.to);
  const reversed = range === 'custom' && !incomplete && custom.from > custom.to;
  const days = countDays(custom.from, custom.to); // only shown when both dates are valid
  // An empty path tells useLoad to wait until the dates make sense.
  const query = new URLSearchParams(dates);
  if (counterId) query.set('counterId', counterId);
  const path = incomplete || reversed ? '' : `/reports/summary?${query}`;
  const { data, error } = useLoad(path);

  const counters = options.data?.counters || [];
  const counter = counters.find((c) => String(c.id) === counterId);
  const period = !dates.from || incomplete ? (range === 'all' ? 'all stored records' : 'choose both dates')
    : dates.from === dates.to ? formatDate(dates.from)
      : `${formatDate(dates.from)} to ${formatDate(dates.to)}`;
  const description = `${period[0].toUpperCase()}${period.slice(1)}.`;

  const filterBar = (
    <>
      <PageHeader title="Reports">{description}</PageHeader>
      <div className="panel period-card">
        <div className="report-row">
          <h2 className="card-title">
            <span className="card-icon"><Icon name="calendar" /></span>Report period
          </h2>
          <div className="segmented" role="group" aria-label="Report period">
            {ranges.map(([value, label, icon]) => (
              <button key={value} type="button" className="seg" aria-pressed={range === value}
                onClick={() => setRange(value)}>
                <Icon name={icon} />{label}
              </button>
            ))}
          </div>
        </div>
        {range === 'custom' && (
          <div className="date-range">
            <div className="date-boxes">
              <label className="date-box">
                <span>From</span>
                <input type="date" value={custom.from} max={custom.to || undefined}
                  onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
              </label>
              <span className="date-arrow" aria-hidden="true"><Icon name="chevron" /></span>
              <label className="date-box">
                <span>To</span>
                <input type="date" value={custom.to} min={custom.from || undefined}
                  onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
              </label>
              {!incomplete && !reversed && (
                <span className="date-days">{days} {days === 1 ? 'day' : 'days'}</span>
              )}
            </div>
            <div className="date-presets" role="group" aria-label="Quick ranges">
              {presets().map(([label, value]) => (
                <button key={label} type="button" className="date-preset"
                  aria-pressed={custom.from === value.from && custom.to === value.to}
                  onClick={() => setCustom(value)}>{label}</button>
              ))}
            </div>
            <Message text={reversed ? 'The start date is after the end date.' : ''} />
          </div>
        )}
        <div className="report-row">
          <Picker title="Choose a counter"
            subtitle={`${counters.length} available`}
            items={[{ id: 'all', name: 'All counters' }, ...counters.map((c) => ({ id: c.id, name: c.is_active ? c.name : `${c.name} (inactive)`, badge: c.prefix }))]}
            value={counterId || 'all'}
            onChange={(v) => setCounterId(v === 'all' ? '' : v)} />
        </div>
      </div>
    </>
  );

  if (incomplete || reversed) return filterBar;
  if (!data) return <>{filterBar}{error ? <Message text={error} /> : <Loading />}</>;

  // Summary tiles are worked out from the same API data as the charts.
  const total = data.busiestHours.reduce((sum, r) => sum + r.total, 0);
  const peak = [...data.busiestHours].sort((a, b) => b.total - a.total)[0];
  const slowest = data.averageWaits
    .filter((r) => r.avg_wait_minutes !== null)
    .sort((a, b) => b.avg_wait_minutes - a.avg_wait_minutes)[0];

  return (
    <>
      {filterBar}
      <div className="tiles admin-tiles">
        <Stat icon="ticket" label="Numbers taken" value={total} />
        <Stat icon="clock" label="Busiest hour" value={peak ? formatHour(peak.hour) : 'No data'} />
        <Stat icon="window" label={counter ? 'Slowest service' : 'Longest average wait'} value={slowest ? slowest.name : 'No data'} />
      </div>
      {!total && <p className="panel empty muted">No queue records for this period. Try another date range.</p>}
      <section className="panel">
        <h2 className="card-title"><span className="card-icon"><Icon name="chart" /></span>Busiest hours</h2>
        <p className="muted">Numbers taken in each hour of the day.</p>
        <div className="chart">
          <Bar options={chartOptions('Numbers taken')}
            data={{
              labels: data.busiestHours.map((r) => formatHour(r.hour)),
              datasets: [{ label: 'Numbers taken', backgroundColor: '#0f5c55', borderRadius: 6,
                data: data.busiestHours.map((r) => r.total) }],
            }} />
        </div>
      </section>
      <section className="panel">
        <h2 className="card-title"><span className="card-icon"><Icon name="clock" /></span>{counter ? 'Average wait and service time per service' : 'Average wait and service time per counter'}</h2>
        <p className="muted">
          Wait is the minutes from taking a number to being called. Service is the minutes from being called to being served.
          Served students only{counter ? `, at ${counter.name}` : ''}.
        </p>
        <div className="chart">
          <Bar options={chartOptions('Minutes', true)}
            data={{
              labels: data.averageWaits.map((r) => r.name),
              datasets: [
                { label: 'Average wait', backgroundColor: '#ffc94a', borderRadius: 6,
                  data: data.averageWaits.map((r) => r.avg_wait_minutes) },
                { label: 'Average service time', backgroundColor: '#0f5c55', borderRadius: 6,
                  data: data.averageWaits.map((r) => r.avg_service_minutes) },
              ],
            }} />
        </div>
      </section>
    </>
  );
}
