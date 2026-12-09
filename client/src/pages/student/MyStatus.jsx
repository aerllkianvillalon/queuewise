import { Link } from 'react-router-dom';
import useLoad from '../../api/useLoad.js';
import Loading from '../../components/Loading.jsx';
import Message from '../../components/Message.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import QueueLine from '../../components/QueueLine.jsx';
import Stat from '../../components/Stat.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Ticket from '../../components/Ticket.jsx';

export default function MyStatus() {
  const { data, error } = useLoad('/queue/mine', 5000);

  if (!data) return error ? <Message text={error} /> : <Loading />;
  const { entry } = data;

  if (!entry) {
    return (
      <div className="panel empty narrow">
        <h1>No active number</h1>
        <p>Take a number to join a line.</p>
        <Link className="button" to="/take">Take a number</Link>
      </div>
    );
  }

  const serving = entry.status === 'serving';

  return (
    <div className="narrow">
      <PageHeader title="My status">This page updates every 5 seconds.</PageHeader>
      <Message text={error} />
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
    </div>
  );
}
