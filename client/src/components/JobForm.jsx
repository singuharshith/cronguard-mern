import { useState } from 'react';

const initialForm = {
  name: '',
  service: '',
  scheduleLabel: '',
  intervalMinutes: '15',
  graceMinutes: '2'
};

export default function JobForm({ onCreate, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    const intervalMinutes = Number(form.intervalMinutes);
    const graceMinutes = Number(form.graceMinutes);
    if (!form.name.trim() || !form.service.trim() || !form.scheduleLabel.trim()) {
      setError('Complete each required field before saving.');
      return;
    }
    if (!Number.isFinite(intervalMinutes) || intervalMinutes < 1) {
      setError('Interval must be at least 1 minute.');
      return;
    }
    if (!Number.isFinite(graceMinutes) || graceMinutes < 0) {
      setError('Grace period must be 0 minutes or more.');
      return;
    }

    setSaving(true);
    try {
      await onCreate({ ...form, intervalMinutes, graceMinutes });
      setForm(initialForm);
      onClose();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">NEW MONITOR</p>
            <h2 id="form-title">Register a scheduled job</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close form">×</button>
        </div>
        <form onSubmit={submit} className="job-form">
          <label>
            Job name <span className="required">*</span>
            <input name="name" value={form.name} onChange={update} placeholder="Nightly database backup" required maxLength={100} />
          </label>
          <label>
            Service <span className="required">*</span>
            <input name="service" value={form.service} onChange={update} placeholder="billing-api" required maxLength={100} />
          </label>
          <label>
            Schedule label <span className="required">*</span>
            <input name="scheduleLabel" value={form.scheduleLabel} onChange={update} placeholder="Every 15 min" required maxLength={100} />
          </label>
          <div className="form-row">
            <label>
              Expected interval (min)
              <input name="intervalMinutes" type="number" min="1" step="1" value={form.intervalMinutes} onChange={update} required />
            </label>
            <label>
              Grace period (min)
              <input name="graceMinutes" type="number" min="0" step="1" value={form.graceMinutes} onChange={update} required />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="button" className="button button-muted" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? 'Registering…' : 'Register job'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

