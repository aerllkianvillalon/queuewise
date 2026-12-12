import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

// A dashed "Choose ..." field that opens a pop-up list (a native dialog) with one choice per row.
//   items: [{ id, name, badge }]   badge is an optional letter shown in the row
export default function Picker({ placeholder, title, subtitle, badge, items, value, onChange, blankId, locked }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const chosen = blankId !== undefined && String(value) === String(blankId)
    ? undefined : items.find((item) => String(item.id) === String(value));

  useEffect(() => {
    const dialog = box.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A locked picker shows the choice but cannot be changed (only one option exists).
  if (locked && chosen) {
    return (
      <div className="st-select chosen locked">
        <span className="st-select-check" aria-hidden="true"><Icon name="check" /></span>
        <span className="st-select-name">{chosen.name}</span>
      </div>
    );
  }

  return (
    <>
      <button type="button" className={chosen ? 'st-select chosen' : 'st-select'}
        onClick={() => setOpen(true)} aria-haspopup="dialog">
        {chosen ? (
          <>
            <span className="st-select-check" aria-hidden="true"><Icon name="check" /></span>
            <span className="st-select-name">{chosen.name}</span>
            <span className="st-select-change">Change</span>
          </>
        ) : (
          <>
            <Icon name="plus" />
            <span>{placeholder}</span>
          </>
        )}
      </button>

      <dialog ref={box} className="st-picker" onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === box.current) setOpen(false); }}
        aria-label={title}>
        <div className="st-picker-head">
          <span className="st-letter" aria-hidden="true">{badge || <Icon name="window" />}</span>
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <button type="button" className="st-picker-close" onClick={() => setOpen(false)} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <ul className="st-pick-list">
          {items.map((item) => {
            const selected = String(item.id) === String(value);
            return (
              <li key={item.id}>
                <button type="button" className={selected ? 'st-pick selected' : 'st-pick'}
                  aria-pressed={selected}
                  onClick={() => { onChange(String(item.id)); setOpen(false); }}>
                  {item.badge && <span className="st-letter small" aria-hidden="true">{item.badge}</span>}
                  <span className="st-pick-name">{item.name}</span>
                  <span className="st-pick-mark" aria-hidden="true">{selected && <Icon name="check" />}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
