import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api.js';
import useLoad from '../../api/useLoad.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import Loading from '../../components/Loading.jsx';
import Message from '../../components/Message.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import QueueLine from '../../components/QueueLine.jsx';
import Stat from '../../components/Stat.jsx';
import StatusAlert from '../../components/StatusAlert.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Ticket from '../../components/Ticket.jsx';

export default function MyStatus() {
  const { data, error, reload } = useLoad('/queue/mine', 5000);
  const [confirming, setConfirming] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function cancelNumber() {
    setConfirming(false);
    setBusy(true);
    setCancelError('');
    try {
      const result = await api('/queue/mine/cancel', { method: 'PATCH' });
      setNotice(result.message);
    } catch (err) {
      setCancelError(err.message);
    }
    await reload();
    setBusy(false);
  }

  if (!data) return error ? <Message text={error} /> : <Loading />;
  const { entry } = data;

  if (!entry) {
    return (
      <div className="panel empty narrow">
        <h1>No active number</h1>
        <Message text={notice} type="success" />
        {data.last?.status === 'skipped' && (
          <Message text={`Your number ${data.last.code} at ${data.last.counter_name} was skipped. Ask at the counter, or take a new number.`} />
        )}
        {data.last?.status === 'served' && (
          <p>Your number {data.last.code} at {data.last.counter_name} was served.</p>
        )}
        <p>Take a number to join a line.</p>
        <Link className="button" to="/take">Take a number</Link>
      </div>
    );
  }

  const serving = entry.status === 'serving';

  return (
    <div className="narrow">
      <PageHeader title="My status">This page updates every 5 seconds.</PageHeader>
      <StatusAlert hideCalled />
      <Message text={error || cancelError} />
      <div className={serving ? 'your-turn' : undefined}>
        <Ticket code={entry.code} title={entry.counter_name} subtitle={entry.service_name}>
          <StatusBadge status={entry.status} />
          {serving ? (
            <p className="turn" role="alert">It's your turn. Please go to the {entry.counter_name} counter.</p>
          ) : (
            <>
              <p className="now-serving" aria-live="polite">
                Now serving <b>{entry.nowServing || 'no one yet'}</b>
              </p>
              <QueueLine peopleAhead={entry.peopleAhead} />
              <div className="ticket-stats">
                <Stat label="Position in line" value={entry.position} />
                <Stat label="People ahead" value={entry.peopleAhead} />
                <Stat label="Estimated wait" value={entry.estimatedMinutes === null
                  ? 'No history yet' : `${entry.estimatedMinutes} min`} />
              </div>
            </>
          )}
        </Ticket>
      </div>
      {!serving && (
        <div className="cancel-row">
          <button className="danger-text" disabled={busy} onClick={() => setConfirming(true)}>
            Cancel my number
          </button>
        </div>
      )}
      <ConfirmDialog open={confirming && !serving} title={`Cancel ${entry.code}?`} icon="close" tone="warning"
        message="You will lose your place in line. This cannot be undone."
        cancelLabel="Keep my number" confirmLabel="Cancel number"
        onCancel={() => setConfirming(false)} onConfirm={cancelNumber} />
    </div>
  );
}
