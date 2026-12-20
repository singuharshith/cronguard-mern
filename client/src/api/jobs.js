const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error('Could not reach the CronGuard API. Check that the backend is running.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status}).`);
  }
  return payload;
}

export const getJobs = (params = {}) => {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.health) query.set('health', params.health);
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request(`/jobs${suffix}`);
};

export const createJob = (job) => request('/jobs', {
  method: 'POST',
  body: JSON.stringify(job)
});

export const pingJob = (id, ping) => request(`/jobs/${id}/ping`, {
  method: 'POST',
  body: JSON.stringify(ping)
});

export const getJobLogs = (id) => request(`/jobs/${id}/logs`);

export const deleteJob = (id) => request(`/jobs/${id}`, {
  method: 'DELETE'
});

