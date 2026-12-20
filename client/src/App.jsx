import { useCallback, useEffect, useState } from 'react';
import { createJob, deleteJob, getJobs, pingJob } from './api/jobs';
import JobCard from './components/JobCard';
import JobForm from './components/JobForm';
import LogDrawer from './components/LogDrawer';
import StatsBar from './components/StatsBar';

const filters = ['all', 'healthy', 'late', 'failing', 'pending'];

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ total: 0, healthy: 0, late: 0, failing: 0, pending: 0 });
  const [search, setSearch] = useState('');
  const [health, setHealth] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  const refresh = useCallback(async () => {
    const result = await getJobs({ search, health: health === 'all' ? '' : health });
    setJobs(result.jobs);
    setStats(result.stats);
    setError('');
  }, [search, health]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getJobs({ search, health: health === 'all' ? '' : health })
      .then((result) => {
        if (!active) return;
        setJobs(result.jobs);
        setStats(result.stats);
        setError('');
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [search, health]);

  async function create(job) {
    await createJob(job);
    await refresh();
  }

  async function ping(id, payload) {
    try {
      await pingJob(id, payload);
      await refresh();
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  async function remove(id) {
    try {
      await deleteJob(id);
      await refresh();
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="CronGuard home">
          <span className="brand-mark"><span /></span>
          <span>Cron<span className="brand-light">Guard</span></span>
        </a>
        <div className="topbar-meta">
          <span className={`live-indicator ${error ? 'indicator-offline' : ''}`} />
          {error ? 'API UNAVAILABLE' : loading ? 'CONNECTING TO API' : 'API CONNECTED'}
        </div>
      </header>

      <section className="page-heading">
        <div>
          <p className="eyebrow">SCHEDULED TASKS / OVERVIEW</p>
          <h1>Job monitors</h1>
          <p className="page-subtitle">A clear view of every heartbeat your team depends on.</p>
        </div>
        <button className="button button-primary add-job-button" onClick={() => setShowForm(true)}>
          <span aria-hidden="true">＋</span> Add job monitor
        </button>
      </section>

      <StatsBar stats={stats} />

      {error && (
        <div className="alert alert-error api-error" role="alert">
          <span>{error}</span>
          <button className="text-button" onClick={() => refresh().catch((e) => setError(e.message))}>Retry</button>
        </div>
      )}

      <section className="jobs-section">
        <div className="section-heading">
          <div>
            <h2>Monitored jobs <span className="count-badge">{stats.total}</span></h2>
            <p>Monitor expected execution windows and recent heartbeats.</p>
          </div>
          <label className="search-box">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jobs or services…" aria-label="Search jobs or services" />
            <kbd>⌘ K</kbd>
          </label>
        </div>

        <div className="filter-row" aria-label="Filter jobs by health">
          {filters.map((filter) => (
            <button
              key={filter}
              className={`filter-pill ${health === filter ? 'filter-active' : ''}`}
              onClick={() => setHealth(filter)}
              aria-pressed={health === filter}
            >
              {filter === 'all' ? 'All jobs' : filter[0].toUpperCase() + filter.slice(1)}
              {filter !== 'all' && <span className={`filter-count count-${filter}`}>{stats[filter]}</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-state"><span className="spinner" /> Loading job monitors…</div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">◷</div>
            <h3>{search || health !== 'all' ? 'No matching jobs' : 'No jobs monitored yet'}</h3>
            <p>{search || health !== 'all'
              ? 'Try another search or health filter.'
              : 'Register a scheduled task to start tracking its heartbeats.'}</p>
            {!search && health === 'all' && <button className="button button-primary" onClick={() => setShowForm(true)}>Add your first job</button>}
          </div>
        ) : (
          <div className="job-grid">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} onPing={ping} onLogs={setSelectedJob} onDelete={remove} />
            ))}
          </div>
        )}
      </section>

      <footer className="app-footer">
        <span><span className="brand-dot" /> CronGuard <span className="footer-separator">/</span> Scheduled job visibility</span>
        <span>HEARTBEATS MADE VISIBLE</span>
      </footer>

      {showForm && <JobForm onCreate={create} onClose={() => setShowForm(false)} />}
      {selectedJob && <LogDrawer job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </main>
  );
}

