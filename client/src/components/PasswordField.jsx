import { useState } from 'react';
import Icon from './Icon.jsx';

// A password input with an eye button that shows or hides what was typed.
export default function PasswordField({ label, hint, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field">
      {label}
      <span className="password-box">
        <input {...props} type={visible ? 'text' : 'password'} />
        <button type="button" className="eye" onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </button>
      </span>
      {hint && <small className="hint">{hint}</small>}
    </label>
  );
}
