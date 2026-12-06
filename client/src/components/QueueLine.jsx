// A picture of the line: one dot per person ahead, then you.
export default function QueueLine({ peopleAhead }) {
  const shown = Math.min(peopleAhead, 8);
  return (
    <div className="queue-line" role="img" aria-label={`${peopleAhead} people ahead of you`}>
      <span className="line-end">Counter</span>
      <div className="line-people">
        {Array.from({ length: shown }, (_, i) => <span key={i} className="dot" />)}
        {peopleAhead > shown && <b>+{peopleAhead - shown}</b>}
        <span className="dot you">You</span>
      </div>
    </div>
  );
}
