import { useEffect } from 'react';

export default function PageHeader({ title, children }) {
  // Show the page name on the browser tab.
  useEffect(() => { document.title = `${title} | QueueWise`; }, [title]);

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
