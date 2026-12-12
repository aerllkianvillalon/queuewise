import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

// Chooses which counters a staff member can work at, in the same dashed field and pop-up
// style as the other pickers. Nothing chosen means "all counters".
//   value: list of counter ids as strings.   onChange gets the new list.
export default function CounterChecks({ label, counters, value, onChange, hint }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const chosen = value || [];
  const names = counters.filter((c) => chosen.includes(String(c.id))).map((c) => c.name);

  useEffect(() => {
    const dialog = box.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const toggle = (id) => {
    const key = String(id);
    onChange(chosen.includes(key) ? chosen.filter((x) => x !== key) : [...chosen, key]);
  };

  return (
    <div className="field counter-checks">
      {label}
      <button type="button" className={names.length ? 'st-select chosen' : 'st-select'}
        onClick={() => setOpen(true)} aria-haspopup="dialog">
        {names.length ? (
          <>
            <span className="st-select-check" aria-hidden="true"><Icon name="check" /></span>
            <span className="st-select-name">{names.join(', ')}</span>
            <span className="st-select-change">Change</span>
          </>
        ) : (
          <>
            <Icon name="plus" />
            <span>All counters (tap to choose)</span>
          </>
        )}
      </button>
      {hint && <small className="hint">{hint}</small>}

      <dialog ref={box} className="st-picker" onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === box.current) setOpen(false); }} aria-label="Choose counters">
        <div className="st-picker-head">
          <span className="st-letter" aria-hidden="true"><Icon name="window" /></span>
          <div>
            <h2>Choose counters</h2>
            <p>Pick one or more, or leave on All counters</p>
          </div>
          <button type="button" className="st-picker-close" onClick={() => setOpen(false)} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <ul className="st-pick-list">
          <li>
            <button type="button" className={chosen.length === 0 ? 'st-pick selected' : 'st-pick'}
              aria-pressed={chosen.length === 0} onClick={() => onChange([])}>
              <span className="st-pick-name">All counters</span>
              <span className="st-pick-mark" aria-hidden="true">{chosen.length === 0 && <Icon name="check" />}</span>
            </button>
          </li>
          {counters.map((c) => {
            const selected = chosen.includes(String(c.id));
            return (
              <li key={c.id}>
                <button type="button" className={selected ? 'st-pick selected' : 'st-pick'}
                  aria-pressed={selected} onClick={() => toggle(c.id)}>
                  <span className="st-letter small" aria-hidden="true">{c.prefix}</span>
                  <span className="st-pick-name">{c.name}</span>
                  <span className="st-pick-mark" aria-hidden="true">{selected && <Icon name="check" />}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="st-picker-foot">
          <button type="button" onClick={() => setOpen(false)}>Done</button>
        </div>
      </dialog>
    </div>
  );
}
