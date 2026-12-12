import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// A centered "are you sure?" box with a round icon on top. The browser's <dialog> handles
// focus and the Esc key. tone: "danger" (red) or "warning" (amber).
export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Delete', cancelLabel = 'Cancel',
  icon = 'trash', tone = 'danger', onConfirm, onCancel,
}) {
  const ref = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);

  return (
    <dialog ref={ref} className={`confirm ${tone}`} onClose={onCancel} aria-labelledby="confirm-title">
      <span className="confirm-icon" aria-hidden="true"><Icon name={icon} /></span>
      <h2 id="confirm-title">{title}</h2>
      <p>{message}</p>
      <div className="confirm-actions">
        <button type="button" className="secondary" onClick={onCancel} autoFocus>{cancelLabel}</button>
        <button type="button" className={tone === 'danger' ? 'danger' : 'warn'} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
