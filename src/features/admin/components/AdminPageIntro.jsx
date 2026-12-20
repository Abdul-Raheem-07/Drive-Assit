import { Plus } from 'lucide-react'

export default function AdminPageIntro({ title, description, onAdd, addLabel = 'Add new' }) {
  return (
    <div className="admin-page-intro">
      <div><p className="admin-demo-eyebrow">LOCAL DEMO DATA</p><h2>{title}</h2><p>{description}</p></div>
      {onAdd && <button className="admin-button admin-button-primary" type="button" onClick={onAdd}><Plus size={17} />{addLabel}</button>}
    </div>
  )
}
