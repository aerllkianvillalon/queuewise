// A labeled input. Pass options to get a dropdown instead.
// "hint" adds a small helper line under the input.
export default function FormField({ label, options, placeholder, hint, ...props }) {
  return (
    <label className="field">
      {label}
      {options ? (
        <select {...props}>
          <option value="">{placeholder || 'Choose…'}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ) : (
        <input placeholder={placeholder} {...props} />
      )}
      {hint && <small className="hint">{hint}</small>}
    </label>
  );
}
