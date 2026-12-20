export default function FormFeedback({ type = 'info', children }) {
  return (
    <div className={`form-feedback form-feedback-${type}`} role={type === 'error' ? 'alert' : 'status'} aria-live="polite">
      {children}
    </div>
  )
}
