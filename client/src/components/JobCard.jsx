import { useState } from 'react';

const labels = {
  healthy: 'Healthy',
  late: 'Late',
  failing: 'Failing',
  pending: 'Pending'
};

function relativeTime(value) {
  if (!value) return 'No heartbeat received';
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (elapsedSeconds < 60) return `${elapsedSeconds}s ago`;
  if (elapsedSeconds < 3600) return `${Math.floor(elapsedSeconds / 60)}m ago`;
  if (elapsedSeconds < 86400) return `${Math.floor(elapsedSeconds / 3600)}h ago`;
  return `${Math.floor(elapsedSeconds / 86400)}d ago`;
}

export default function JobCard({ job, onPing, onLogs, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function sendPing(payload) {
    setBusy(true);
    try {
      await onPing(job._id, payload);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await onDelete(job._id);
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="job-title-wrap">
          <span className={`service-icon icon-${job.health}`} aria-hidden="true">
            {job.service.slice(0, 1).toUpperCase()}
          </span>
          <div className="job-title">
            <h3>{job.name}</h3>
            <span className="service-name">{job.service}</span>
          </div>
        </div>
        <span className={`status-pill status-${job.health}`}>
          <span className="status-dot" />{labels[job.health] || job.health}
        </span>
      </div>

      <div className="job-details">
        <div className="detail-block">
          <span className="detail-label">SCHEDULE</span>
          <span className="detail-value">{job.scheduleLabel}</span>
        </div>
        <div className="detail-block">
          <span className="detail-label">INTERVAL</span>
          <span className="detail-value mono">{job.intervalMinutes}m <span className="muted-inline">+ {job.graceMinutes}m grace</span></span>
        </div>
      </div>

      <div className="endpoint">
        <span className="method-tag">POST</span>
        <code>/api/jobs/{job._id}/ping</code>
      </div>

      <div className="job-card-footer">
        <span className="last-ping"><span className="pulse-dot" />Last ping <strong>{relativeTime(job.lastPingAt)}</strong></span>
        <div className="card-actions">
          <button className="button button-small button-success" disabled={busy} onClick={() => sendPing({ status: 'success', durationMs: 142 })}>Ping OK</button>
          <button className="button button-small button-danger-outline" disabled={busy} onClick={() => sendPing({ status: 'failure', durationMs: 0, message: 'Simulated failure from CronGuard dashboard.' })}>Simulate Fail</button>
          <button className="button button-small button-muted" onClick={() => onLogs(job)}>Logs</button>
          {confirming ? (
            <span className="confirm-delete">
              <button className="text-button text-danger" onClick={remove} disabled={busy}>Confirm</button>
              <button className="text-button" onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
            </span>
          ) : (
            <button className="button button-small button-quiet-danger" onClick={() => setConfirming(true)}>Delete</button>
          )}
        </div>
      </div>
    </article>
  );
}

