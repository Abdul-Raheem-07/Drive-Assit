import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function AdminDialog({ title, children, onClose, wide = false }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="admin-dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`admin-dialog${wide ? ' admin-dialog-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
        <div className="admin-dialog-heading">
          <h2 id="admin-dialog-title">{title}</h2>
          <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}
