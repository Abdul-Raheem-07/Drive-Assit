import { useState } from 'react'
import AdminDialog from './AdminDialog'

export default function AdminRecordDialog({ title, fields, record, submitLabel, onSave, onClose, wide = false }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.filter((field) => field.type !== 'file').map((field) => [field.name, record?.[field.name] ?? field.defaultValue ?? ''])))
  const [errors, setErrors] = useState({})
  const [fileName, setFileName] = useState('')

  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    fields.forEach((field) => {
      const value = values[field.name]
      if (field.required && !String(value ?? '').trim()) nextErrors[field.name] = `${field.label} is required.`
      else if (field.type === 'number' && value !== '' && (!Number.isFinite(Number(value)) || Number(value) < (field.min ?? 0))) {
        nextErrors[field.name] = `${field.label} must be ${field.min === undefined ? 'a valid number' : `at least ${field.min}`}.`
      } else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        nextErrors[field.name] = 'Enter a valid email address.'
      }
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const cleaned = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
    fields.filter((field) => field.type === 'number').forEach((field) => {
      if (cleaned[field.name] !== '') cleaned[field.name] = Number(cleaned[field.name])
    })
    onSave(cleaned)
  }

  return (
    <AdminDialog title={title} onClose={onClose} wide={wide}>
      <form className="admin-record-form" onSubmit={submit} noValidate>
        <div className="admin-form-grid">
          {fields.map((field) => (
            <label key={field.name} className={`admin-form-field${field.type === 'textarea' ? ' field-span-2' : ''}`}>
              <span>{field.label}{field.required && <i aria-hidden="true"> *</i>}</span>
              {field.type === 'textarea' ? (
                <textarea rows={3} value={values[field.name]} placeholder={field.placeholder} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} />
              ) : field.type === 'select' ? (
                <select value={values[field.name]} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}>
                  <option value="">Select {field.label.toLowerCase()}</option>
                  {field.options.map((option) => {
                    const value = typeof option === 'object' ? option.value : option
                    const label = typeof option === 'object' ? option.label : option
                    return <option key={value} value={value}>{label}</option>
                  })}
                </select>
              ) : field.type === 'file' ? (
                <>
                  <input type="file" accept="image/*" onChange={(event) => setFileName(event.target.files?.[0]?.name || '')} />
                  <small>{fileName ? `${fileName} selected for this preview; no file is uploaded or persisted.` : 'Image selection is a local UI preview only; no file is uploaded.'}</small>
                </>
              ) : (
                <input
                  type={field.type || 'text'}
                  min={field.type === 'number' ? field.min ?? 0 : undefined}
                  step={field.type === 'number' ? field.step ?? 'any' : undefined}
                  value={values[field.name]}
                  placeholder={field.placeholder}
                  onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                />
              )}
              {errors[field.name] && <small className="admin-field-error">{errors[field.name]}</small>}
            </label>
          ))}
        </div>
        <p className="admin-form-note">Changes are submitted to the Drive Assist development API and saved to its database.</p>
        <div className="admin-dialog-actions">
          <button type="button" className="admin-button admin-button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="admin-button admin-button-primary">{submitLabel}</button>
        </div>
      </form>
    </AdminDialog>
  )
}
