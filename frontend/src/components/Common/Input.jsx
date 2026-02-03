import './Input.css'

export default function Input({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled = false,
  error = null,
  helperText = null,
  rightElement = null,
  className = '',
  name,
  step,
  required,
  ...rest
}) {
  return (
    <div className={`input-group ${className} ${rightElement ? 'has-right' : ''}`}>
      {label && <label className="input-label">{label}</label>}
      <div className="input-wrapper">
        <input
          type={type}
          className={`input ${error ? 'input-error' : ''}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          name={name}
          step={step}
          required={required}
          {...rest}
        />
        {rightElement && <div className="input-right-element">{rightElement}</div>}
      </div>
      {error && <div className="input-error-text">{error}</div>}
      {helperText && !error && <div className="input-helper-text">{helperText}</div>}
    </div>
  )
}
