import useTitle from '../useTitle.js';

export default function PageHeader({ title, children }) {
  useTitle(title);

  const today = new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <span className="today">{today}</span>
    </div>
  );
}
