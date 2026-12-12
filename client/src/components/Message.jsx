import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

// A notice with a close button. It comes back when the text changes (or is cleared and shown again).
// onClose is optional, for callers that need to remember the close. className adds extra classes.
export default function Message({ text, type = 'error', className = '', onClose }) {
  const [closed, setClosed] = useState(false);
  useEffect(() => { setClosed(false); }, [text]);
  if (!text || closed) return null;

  function close() {
    setClosed(true);
    onClose?.();
  }

  return (
    <div className={`message ${type} ${className}`.trim()} role="alert">
      <span>{text}</span>
      <button type="button" className="message-close" aria-label="Close message" onClick={close}>
        <Icon name="close" />
      </button>
    </div>
  );
}
