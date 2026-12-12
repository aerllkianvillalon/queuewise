// The QueueWise logo: badge plus a two-line wordmark. Use light={true} on white backgrounds.
export default function Brand({ light = false }) {
  return (
    <div className={light ? 'brand brand-light' : 'brand'}>
      <span aria-hidden="true">Q</span>
      <div className="brand-text">
        <small>Campus queue</small>
        <b>QueueWise</b>
      </div>
    </div>
  );
}
