import AdminDialog from './AdminDialog'

export default function AdminConfirmDialog({ title, description, confirmLabel = 'Confirm demo action', onConfirm, onCancel, destructive = false }) {
  return (
    <AdminDialog title={title} onClose={onCancel}>
      <p className="admin-dialog-description">{description}</p>
      <div className="admin-dialog-actions">
        <button type="button" className="admin-button admin-button-secondary" onClick={onCancel}>Cancel</button>
        <button type="button" className={`admin-button${destructive ? ' admin-button-danger' : ' admin-button-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </AdminDialog>
  )
}
