import { useState } from 'react';
import Icon from './Icon.jsx';
import PickerDialog, { PickRow } from './PickerDialog.jsx';

// A dashed "Choose ..." field that opens a pop-up list with one choice per row.
//   items: [{ id, name, badge }]   badge is an optional letter shown in the row
//   blankId: the item that means "nothing chosen" (the field stays dashed)
//   locked: show the choice without a pop-up (only one option exists)
export default function Picker({ placeholder, title, subtitle, badge, items, value, onChange, blankId, locked }) {
  const [open, setOpen] = useState(false);
  const chosen = blankId !== undefined && String(value) === String(blankId)
    ? undefined : items.find((item) => String(item.id) === String(value));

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
      <PickerDialog open={open} onClose={() => setOpen(false)} title={title} subtitle={subtitle} badge={badge}>
        {items.map((item) => (
          <PickRow key={item.id} badge={item.badge} name={item.name} selected={String(item.id) === String(value)}
            onClick={() => { onChange(String(item.id)); setOpen(false); }} />
        ))}
      </PickerDialog>
    </>
  );
}
