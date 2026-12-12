import { useState } from 'react';
import Icon from './Icon.jsx';
import PickerDialog, { PickRow } from './PickerDialog.jsx';

// Chooses which counters a staff member can work at, in the same dashed field and pop-up
// style as the other pickers. Nothing chosen means "all counters".
//   value: list of counter ids as strings.   onChange gets the new list.
export default function CounterChecks({ label, counters, value, onChange, hint }) {
  const [open, setOpen] = useState(false);
  const chosen = value || [];
  const names = counters.filter((c) => chosen.includes(String(c.id))).map((c) => c.name);
  const close = () => setOpen(false);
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

      <PickerDialog open={open} onClose={close} title="Choose counters"
        subtitle="Pick one or more, or leave on All counters"
        footer={<div className="st-picker-foot"><button type="button" onClick={close}>Done</button></div>}>
        <PickRow name="All counters" selected={chosen.length === 0} onClick={() => onChange([])} />
        {counters.map((c) => (
          <PickRow key={c.id} badge={c.prefix} name={c.name} selected={chosen.includes(String(c.id))}
            onClick={() => toggle(c.id)} />
        ))}
      </PickerDialog>
    </div>
  );
}
