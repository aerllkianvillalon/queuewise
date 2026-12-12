import { useState } from 'react';
import useLoad from '../api/useLoad.js';
import { useAuth } from '../context/AuthContext.jsx';
import Message from './Message.jsx';

// Tells a student, on any page, that their number was served. It looks like the green notice
// after saving, and stays until they close it. The closed alert is remembered in this browser,
// so the same number never shows it twice.
export default function ServedAlert() {
  const { user } = useAuth();
  const { data } = useLoad('/queue/mine', 5000);
  const storageKey = `qw-served-closed-${user.id}`;
  const [closedId, setClosedId] = useState(() => {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  });

  const last = data?.last;
  if (!last || last.status !== 'served' || String(last.id) === closedId) return null;

  function remember() {
    setClosedId(String(last.id));
    try { localStorage.setItem(storageKey, String(last.id)); } catch { /* the alert just comes back next time */ }
  }

  return (
    <Message type="success" className="served-alert" onClose={remember}
      text={`Your number ${last.code} at ${last.counter_name} was served. Thank you!`} />
  );
}
