import { BarElement, CategoryScale, Chart, Legend, LinearScale, Title, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useState } from 'react';
import useLoad from '../../api/useLoad.js';
import FormField from '../../components/FormField.jsx';
import { dateInManila, formatDate, formatHour } from '../../format.js';
import Message from '../../components/Message.jsx';
import Loading from '../../components/Loading.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Icon from '../../components/Icon.jsx';
import Stat from '../../components/Stat.jsx';

Chart.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

// Settings shared by both charts. The heading above each chart is its title.
const chartOptions = (yLabel) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, title: { display: true, text: yLabel } },
  },
});

const ranges = [['all', 'All time', 'chart'], ['today', 'Today', 'clock'], ['week', 'Last 7 days', 'hourglass'], ['custom', 'Choose dates', 'calendar']];

export default function Reports() {
  const [range, setRange] = useState('all');
  const [custom, setCustom] = useState({ from: dateInManila(6), to: dateInManila() });

  let dates = {};
  if (range === 'today') dates = { from: dateInManila(), to: dateInManila() };
  if (range === 'week') dates = { from: dateInManila(6), to: dateInManila() }; // includes today
  if (range === 'custom') dates = custom;

  const incomplete = range === 'custom' && !(custom.from && custom.to);
  const reversed = range === 'custom' && !incomplete && custom.from > custom.to;
  // An empty path tells useLoad to wait until the dates make sense.
  const path = incomplete || reversed ? '' : `/reports/summary?${new URLSearchParams(dates)}`;
  const { data, error } = useLoad(path);

  const description = !dates.from || incomplete ? (range === 'all' ? 'All stored queue records.' : 'Choose both dates.')
    : dates.from === dates.to ? `Records from ${formatDate(dates.from)}.`
      : `Records from ${formatDate(dates.from)} to ${formatDate(dates.to)}.`;

  const filterBar = (
    <>
      <PageHeader title="Reports">{description}</PageHeader>
      <div className="panel period-card">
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
        {range === 'custom' && (
          <div className="period-dates">
            <FormField label="From" type="date" value={custom.from}
              onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
            <span className="period-arrow" aria-hidden="true"><Icon name="chevron" /></span>
            <FormField label="To" type="date" value={custom.to}
              onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
          </div>
        )}
        <Message text={reversed ? 'The start date is after the end date.' : ''} />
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
        <Stat icon="window" label="Longest average wait" value={slowest ? slowest.name : 'No data'} />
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
        <h2 className="card-title"><span className="card-icon"><Icon name="clock" /></span>Average wait per counter</h2>
        <p className="muted">Minutes from taking a number to being called, for served students.</p>
        <div className="chart">
          <Bar options={chartOptions('Minutes')}
            data={{
              labels: data.averageWaits.map((r) => r.name),
              datasets: [{ label: 'Minutes', backgroundColor: '#ffc94a', borderRadius: 6,
                data: data.averageWaits.map((r) => r.avg_wait_minutes) }],
            }} />
        </div>
      </section>
    </>
  );
}
