export default function FormField({
  as = 'input',
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  options = [],
  endAdornment,
  required = true,
  className = '',
  ...props
}) {
  const Control = as
  const controlId = id || name
  const descriptionId = error ? `${controlId}-error` : hint ? `${controlId}-hint` : undefined
  const controlClassName = `form-control${endAdornment ? ' form-control-with-action' : ''}`

  return (
    <div className={`form-field ${className}`.trim()}>
      <label htmlFor={controlId}>
        {label}
        {required && <span className="required-indicator" aria-hidden="true"> *</span>}
      </label>
      <div className="form-control-wrap">
        {as === 'select' ? (
          <Control
            className={controlClassName}
            id={controlId}
            name={name}
            value={value}
            onChange={onChange}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={descriptionId}
            {...props}
          >
            <option value="">Select {label.toLowerCase()}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Control>
        ) : (
          <Control
            className={controlClassName}
            id={controlId}
            name={name}
            type={as === 'input' ? type : undefined}
            value={value}
            onChange={onChange}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={descriptionId}
            {...props}
          />
        )}
        {endAdornment && <span className="form-control-adornment">{endAdornment}</span>}
      </div>
      {error && <span className="form-field-message" id={`${controlId}-error`}>{error}</span>}
      {!error && hint && <span className="form-field-hint" id={`${controlId}-hint`}>{hint}</span>}
    </div>
  )
}
