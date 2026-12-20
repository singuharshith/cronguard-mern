const cards = [
  { key: 'total', label: 'Total jobs', tone: 'neutral' },
  { key: 'healthy', label: 'Healthy', tone: 'healthy' },
  { key: 'late', label: 'Late', tone: 'late' },
  { key: 'failing', label: 'Failing', tone: 'failing' }
];

export default function StatsBar({ stats }) {
  return (
    <section className="stats-grid" aria-label="Job summary">
      {cards.map(({ key, label, tone }) => (
        <article className={`stat-card stat-${tone}`} key={key}>
          <span className="stat-label">{label}</span>
          <strong className="stat-value">{stats[key] ?? 0}</strong>
          <span className="stat-caption">{key === 'total' ? 'registered schedules' : 'jobs right now'}</span>
        </article>
      ))}
    </section>
  );
}

