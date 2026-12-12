import useModal from '../useModal.js';
import Icon from './Icon.jsx';

// The pop-up used by the dashed pickers: a teal header, a list of rows and an optional footer.
export default function PickerDialog({ open, onClose, title, subtitle, badge, footer, children }) {
  const box = useModal(open);
  return (
    <dialog ref={box} className="st-picker" onClose={onClose}
      onClick={(e) => { if (e.target === box.current) onClose(); }} aria-label={title}>
      <div className="st-picker-head">
        <span className="st-letter" aria-hidden="true">{badge || <Icon name="window" />}</span>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="st-picker-close" onClick={onClose} aria-label="Close">
          <Icon name="close" />
        </button>
      </div>
      <ul className="st-pick-list">{children}</ul>
      {footer}
    </dialog>
  );
}

// One row in the list. Shows a letter badge when given and a tick circle for the chosen row.
export function PickRow({ badge, name, selected, onClick }) {
  return (
    <li>
      <button type="button" className={selected ? 'st-pick selected' : 'st-pick'}
        aria-pressed={selected} onClick={onClick}>
        {badge && <span className="st-letter small" aria-hidden="true">{badge}</span>}
        <span className="st-pick-name">{name}</span>
        <span className="st-pick-mark" aria-hidden="true">{selected && <Icon name="check" />}</span>
      </button>
    </li>
  );
}
