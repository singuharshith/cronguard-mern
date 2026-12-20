import { useEffect, useState } from 'react';
import { getJobLogs } from '../api/jobs';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium'
  }).format(new Date(value));
}

export default function LogDrawer({ job, onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJobLogs(job._id)
      .then((result) => {
        if (active) setLogs(result.logs);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [job._id]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside className="log-drawer" role="dialog" aria-modal="true" aria-labelledby="logs-title">
        <div className="drawer-header">
          <div>
            <p className="eyebrow">EXECUTION HISTORY</p>
            <h2 id="logs-title">{job.name}</h2>
            <span className="service-name">{job.service}</span>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close logs">×</button>
        </div>
        {loading ? <div className="drawer-state">Loading execution logs…</div> : null}
        {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
        {!loading && !error && logs.length === 0 ? (
          <div className="drawer-state">No heartbeats recorded yet.</div>
        ) : null}
        {!loading && !error && logs.length > 0 ? (
          <ol className="log-list">
            {logs.map((log) => (
              <li className="log-entry" key={log._id}>
                <span className={`log-marker log-${log.status}`} />
                <div className="log-content">
                  <div className="log-heading">
                    <span className={`status-pill status-${log.status === 'success' ? 'healthy' : 'failing'}`}>
                      <span className="status-dot" />{log.status === 'success' ? 'Success' : 'Failure'}
                    </span>
                    <time dateTime={log.createdAt}>{formatDate(log.createdAt)}</time>
                  </div>
                  <p className="log-meta"><span className="mono">{log.durationMs} ms</span>{log.message && ` · ${log.message}`}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : null}
      </aside>
    </div>
  );
}

