import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/api.js';
import useLoad from '../../api/useLoad.js';
import ChoiceGroup from '../../components/ChoiceGroup.jsx';
import Loading from '../../components/Loading.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Stat from '../../components/Stat.jsx';
import Message from '../../components/Message.jsx';

export default function TakeNumber() {
  const navigate = useNavigate();
  const { data, error } = useLoad('/options');
  const mine = useLoad('/queue/mine', 10000);
  const [counterId, setCounterId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const estimate = useLoad(counterId && `/queue/estimate/${counterId}`, 10000);

  if (error) return <Message text={error} />;
  if (!data || (!mine.data && !mine.error)) return <Loading />;

  // A student can hold one number at a time, so say that before they fill the form.
  const active = mine.data?.entry;
  if (active) {
    return (
      <div className="panel empty narrow">
        <span className="chip big-chip">{active.code}</span>
        <h1>You already have a number</h1>
        <p>{active.counter_name}: {active.service_name}</p>
        <Link className="button" to="/status">View my status</Link>
      </div>
    );
  }

  const counters = data.counters.filter((c) => c.is_active);
  const services = data.services.filter((s) => s.is_active && String(s.counter_id) === counterId);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setSubmitError('');
    try {
      await api('/queue', { method: 'POST', body: { serviceTypeId: serviceId } });
      navigate('/status');
    } catch (err) {
      setSubmitError(err.message);
      setBusy(false);
    }
  }

  const wait = estimate.data?.estimatedMinutes;
  const counter = counters.find((c) => String(c.id) === counterId);
  const service = services.find((s) => String(s.id) === serviceId);

  return (
    <>
      <PageHeader title="Take a number">Pick a counter, then what you need.</PageHeader>
      <form className="split" onSubmit={handleSubmit}>
        <div className="panel">
          <ChoiceGroup large legend="Counter" name="counter" value={counterId}
            options={counters.map((c) => ({ value: c.id, label: c.name, mark: c.prefix }))}
            onChange={(id) => { setCounterId(id); setServiceId(''); }} />
          {counterId && (
            <ChoiceGroup legend="Service" name="service" value={serviceId} onChange={setServiceId}
              options={services.map((s) => ({ value: s.id, label: s.name }))} />
          )}
          {counterId && !services.length && <p>This counter has no available services.</p>}
        </div>
        <aside className="board summary" aria-live="polite">
          <h2>{counter ? counter.name : 'Current wait'}</h2>
          <p className="soft">{service ? service.name : counter ? 'Now choose a service.' : 'Choose a counter to see its line.'}</p>
          {counterId && estimate.data && (
            <div className="summary-stats">
              <Stat label="People ahead" value={estimate.data.peopleAhead} />
              <Stat label="Estimated wait" value={wait === null ? 'No history yet' : `${wait} min`} />
            </div>
          )}
          <button className="gold wide" disabled={busy || !serviceId}>Get my number</button>
          <Message text={submitError || estimate.error} />
        </aside>
      </form>
    </>
  );
}
