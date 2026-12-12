import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/api.js';
import useLoad from '../../api/useLoad.js';
import Icon from '../../components/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import Loading from '../../components/Loading.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import CountUp from '../../components/CountUp.jsx';
import Stat from '../../components/Stat.jsx';
import Message from '../../components/Message.jsx';

// The greeting strip. When the student already holds a number, it shows that number and a shortcut.
function Welcome({ name, active }) {
  const first = name.split(' ')[0];
  return (
    <section className="st-intro" aria-label="Welcome">
      <div>
        <h2>Hi, {first}</h2>
        <p>
          {active
            ? `You already have a number in line at ${active.counter_name}: ${active.service_name}.`
            : "Pick a counter and a service. We'll show you where you are in line."}
        </p>
      </div>
      {active && (
        <div className="st-mine">
          <Link className="button gold" to="/status">View my status</Link>
        </div>
      )}
    </section>
  );
}

export default function TakeNumber() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, error } = useLoad('/options');
  const mine = useLoad('/queue/mine', 10000);
  const [counterId, setCounterId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const picker = useRef(null);
  const estimate = useLoad(counterId && `/queue/estimate/${counterId}`, 10000);

  // The service list opens in a pop-up (a native dialog), so only one counter's services are shown.
  useEffect(() => {
    const box = picker.current;
    if (!box) return;
    if (picking && !box.open) box.showModal();
    if (!picking && box.open) box.close();
  }, [picking]);

  if (error) return <Message text={error} />;
  if (!data || (!mine.data && !mine.error)) return <Loading />;

  // A student can hold one number at a time, so say that before they fill the form.
  const active = mine.data?.entry;
  if (active) {
    return (
      <>
        <PageHeader title="Take a number">You can hold one number at a time.</PageHeader>
        <Welcome name={user.full_name} active={active} />
      </>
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
      <PageHeader title="Take a number">Choose a counter and a service. Your number appears right away.</PageHeader>
      <Welcome name={user.full_name} />
      <form className="st-layout" onSubmit={handleSubmit}>
        <div className="st-steps">
          <fieldset className="st-card">
            <legend><span className="st-step">1</span>Choose a counter</legend>
            <div className="st-options">
              {counters.map((c) => (
                <label key={c.id} className="st-option">
                  <input type="radio" name="counter" value={c.id} required
                    checked={counterId === String(c.id)}
                    onChange={() => { setCounterId(String(c.id)); setServiceId(''); }} />
                  <span className="st-letter" aria-hidden="true">{c.prefix}</span>
                  <span className="st-option-name">{c.name}</span>
                  <span className="st-tick" aria-hidden="true"><Icon name="check" /></span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={counterId ? 'st-card' : 'st-card st-locked'} disabled={!counterId}>
            <legend><span className="st-step">2</span>Choose a service</legend>
            {!counterId && <p className="st-hint">Pick a counter first and its services will show here.</p>}
            {counterId && !services.length && <p className="st-hint">This counter has no available services.</p>}
            {counterId && services.length > 0 && (
              <button type="button" className={service ? 'st-select chosen' : 'st-select'}
                onClick={() => setPicking(true)} aria-haspopup="dialog">
                <span>{service ? service.name : 'Choose a service'}</span>
                <Icon name="chevron" />
              </button>
            )}
          </fieldset>
        </div>

        <aside className="board summary" aria-live="polite">
          <h2>{counter ? counter.name : 'Current wait'}</h2>
          <p className="soft">{service ? service.name : counter ? 'Now choose a service.' : 'Choose a counter to see its line.'}</p>
          <div className={counterId && estimate.data ? 'summary-stats' : 'summary-stats waiting'}>
            <Stat label="People ahead"
              value={counterId && estimate.data ? <CountUp value={estimate.data.peopleAhead} /> : '-'} />
            <Stat label="Estimated wait"
              value={counterId && estimate.data
                ? (wait === null ? 'No history yet' : <CountUp value={wait} suffix=" min" />) : '-'} />
          </div>
          <button className="gold wide" disabled={busy || !serviceId}>Get my number</button>
          <Message text={submitError || estimate.error} />
        </aside>
      </form>

      <dialog ref={picker} className="st-picker" onClose={() => setPicking(false)}
        onClick={(e) => { if (e.target === picker.current) setPicking(false); }}
        aria-labelledby="picker-title">
        <div className="st-picker-head">
          <span className="st-letter" aria-hidden="true">{counter?.prefix}</span>
          <div>
            <h2 id="picker-title">Choose a service</h2>
            <p>{counter ? `${counter.name} counter` : ''} · {services.length} available</p>
          </div>
          <button type="button" className="st-picker-close" onClick={() => setPicking(false)}
            aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <ul className="st-pick-list">
          {services.map((s) => {
            const selected = String(s.id) === serviceId;
            return (
              <li key={s.id}>
                <button type="button" className={selected ? 'st-pick selected' : 'st-pick'}
                  aria-pressed={selected}
                  onClick={() => { setServiceId(String(s.id)); setPicking(false); }}>
                  <span>{s.name}</span>
                  <span className="st-pick-mark" aria-hidden="true">{selected && <Icon name="check" />}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
      <p className="st-reminder">
        <Icon name="clock" />
        <span><strong>Stay near the counter.</strong> If you miss your turn, staff may skip your number.</span>
      </p>
    </>
  );
}
