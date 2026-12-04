// A labeled input. Pass options to get a dropdown instead.
export default function FormField({ label, options, placeholder, ...props }) {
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
        <input {...props} />
      )}
    </label>
  );
}
