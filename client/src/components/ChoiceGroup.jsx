// Large tap targets that work like a dropdown. They are real radio buttons,
// so the keyboard and form validation still work.
export default function ChoiceGroup({ legend, name, options, value, onChange, disabled, large }) {
  return (
    <fieldset className={large ? 'choices large' : 'choices'} disabled={disabled}>
      <legend>{legend}</legend>
      <div className="choice-grid">
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input type="radio" name={name} value={option.value} required
              checked={String(option.value) === value}
              onChange={() => onChange(String(option.value))} />
            {option.mark && <span className="choice-mark" aria-hidden="true">{option.mark}</span>}
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
