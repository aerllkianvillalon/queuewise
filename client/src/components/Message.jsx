import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

// A notice with a close button. It comes back when the text changes (or is cleared and shown again).
export default function Message({ text, type = 'error' }) {
  const [closed, setClosed] = useState(false);
  useEffect(() => { setClosed(false); }, [text]);
  if (!text || closed) return null;
  return (
    <div className={`message ${type}`} role="alert">
      <span>{text}</span>
      <button type="button" className="message-close" aria-label="Close message" onClick={() => setClosed(true)}>
        <Icon name="close" />
      </button>
    </div>
  );
}
