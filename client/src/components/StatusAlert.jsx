import { useState } from 'react';
import useLoad from '../api/useLoad.js';
import { useAuth } from '../context/AuthContext.jsx';
import Message from './Message.jsx';

// Tells a student when their number is called ("called", Take a number only) and when it is
// served ("served", any page). It looks like the notice after saving, and stays until they close it.
// The closed alert is remembered in this browser, so the same number never shows it twice.
function readClosed(userId, kind) {
  try { return localStorage.getItem(`qw-${kind}-closed-${userId}`); } catch { return null; }
}

// hideCalled: leave out the "your turn" alert, for pages other than Take a number.
export default function StatusAlert({ hideCalled = false }) {
  const { user } = useAuth();
  const { data } = useLoad('/queue/mine', 5000);
  const [closed, setClosed] = useState(() => ({
    called: readClosed(user.id, 'called'),
    served: readClosed(user.id, 'served'),
  }));

  const { entry, last } = data || {};
  let alert = null;
  if (entry?.status === 'serving') {
    if (hideCalled) return null;
    alert = {
      kind: 'called', id: entry.id, type: 'info',
      text: `It's your turn! Please go to ${entry.counter_name} now with number ${entry.code}.`,
    };
  } else if (last?.status === 'served') {
    alert = {
      kind: 'served', id: last.id, type: 'success',
      text: `Your number ${last.code} at ${last.counter_name} was served. Thank you!`,
    };
  }
  if (!alert || String(alert.id) === closed[alert.kind]) return null;

  function remember() {
    setClosed({ ...closed, [alert.kind]: String(alert.id) });
    try { localStorage.setItem(`qw-${alert.kind}-closed-${user.id}`, String(alert.id)); } catch { /* the alert just comes back next time */ }
  }

  return <Message type={alert.type} className="status-alert" onClose={remember} text={alert.text} />;
}
