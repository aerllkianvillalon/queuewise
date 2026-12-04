// The queue number, drawn like a paper ticket with a tear-off stub.
export default function Ticket({ code, title, subtitle, children }) {
  return (
    <article className="ticket">
      <div className="ticket-top">
        <p className="ticket-title">{title}</p>
        <p className="ticket-code">{code}</p>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="ticket-stub">{children}</div>
    </article>
  );
}
