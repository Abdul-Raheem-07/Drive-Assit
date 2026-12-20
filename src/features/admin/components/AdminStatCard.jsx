export default function AdminStatCard({ label, value, note, icon: Icon, tone = 'red' }) {
  return (
    <article className="admin-stat-card">
      <div className={`admin-stat-icon tone-${tone}`}><Icon size={20} strokeWidth={1.9} /></div>
      <div className="admin-stat-copy">
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{note}</span>
      </div>
    </article>
  )
}
