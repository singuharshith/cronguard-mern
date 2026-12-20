const Job = require('../models/Job');
const PingLog = require('../models/PingLog');

function calculateHealth(job, now = Date.now()) {
  if (!job.lastPingAt) return 'pending';
  if (job.lastStatus === 'failing') return 'failing';

  const allowedMs = (job.intervalMinutes + job.graceMinutes) * 60 * 1000;
  return now - new Date(job.lastPingAt).getTime() > allowedMs ? 'late' : 'healthy';
}

function serializeJob(job, now) {
  const data = typeof job.toObject === 'function' ? job.toObject() : job;
  return { ...data, health: calculateHealth(data, now) };
}

async function getJobs(req, res, next) {
  try {
    const jobs = await Job.find().sort({ updatedAt: -1 });
    const now = Date.now();
    const withHealth = jobs.map((job) => serializeJob(job, now));
    const stats = {
      total: withHealth.length,
      healthy: 0,
      late: 0,
      failing: 0,
      pending: 0
    };

    withHealth.forEach((job) => {
      stats[job.health] += 1;
    });

    const search = typeof req.query.search === 'string'
      ? req.query.search.trim().toLowerCase()
      : '';
    const health = typeof req.query.health === 'string'
      ? req.query.health.trim().toLowerCase()
      : '';
    const validHealth = ['healthy', 'late', 'failing', 'pending'];
    const filtered = withHealth.filter((job) => {
      const matchesSearch = !search ||
        `${job.name} ${job.service} ${job.scheduleLabel}`.toLowerCase().includes(search);
      const matchesHealth = !health || !validHealth.includes(health) || job.health === health;
      return matchesSearch && matchesHealth;
    });

    res.json({ jobs: filtered, stats });
  } catch (error) {
    next(error);
  }
}

async function createJob(req, res, next) {
  try {
    const { name, service, scheduleLabel, intervalMinutes, graceMinutes } = req.body;
    const requiredFields = { name, service, scheduleLabel };
    const missingField = Object.entries(requiredFields).find(
      ([, value]) => typeof value !== 'string' || !value.trim()
    );

    if (missingField) {
      return res.status(400).json({ error: `${missingField[0]} is required.` });
    }

    if (intervalMinutes === undefined || intervalMinutes === null || intervalMinutes === '') {
      return res.status(400).json({ error: 'intervalMinutes is required.' });
    }

    const interval = Number(intervalMinutes);
    if (!Number.isFinite(interval) || interval < 1) {
      return res.status(400).json({ error: 'intervalMinutes must be a number of at least 1.' });
    }

    const grace = graceMinutes === undefined || graceMinutes === '' ? 2 : Number(graceMinutes);
    if (!Number.isFinite(grace) || grace < 0) {
      return res.status(400).json({ error: 'graceMinutes must be a number of 0 or greater.' });
    }

    const job = await Job.create({
      name,
      service,
      scheduleLabel,
      intervalMinutes: interval,
      graceMinutes: grace
    });

    res.status(201).json({ job: serializeJob(job) });
  } catch (error) {
    next(error);
  }
}

async function recordPing(req, res, next) {
  try {
    const { status, durationMs = 0, message = '' } = req.body;
    if (!['success', 'failure'].includes(status)) {
      return res.status(400).json({ error: "status must be either 'success' or 'failure'." });
    }
    if (!Number.isFinite(durationMs) || durationMs < 0) {
      return res.status(400).json({ error: 'durationMs must be a number of 0 or greater.' });
    }
    if (typeof message !== 'string') {
      return res.status(400).json({ error: 'message must be a string.' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });

    const log = await PingLog.create({
      jobId: job._id,
      status,
      durationMs,
      message
    });

    job.lastPingAt = log.createdAt;
    job.lastStatus = status === 'success' ? 'healthy' : 'failing';
    await job.save();

    res.status(201).json({ job: serializeJob(job), log });
  } catch (error) {
    next(error);
  }
}

async function getJobLogs(req, res, next) {
  try {
    const job = await Job.findById(req.params.id).select('_id');
    if (!job) return res.status(404).json({ error: 'Job not found.' });

    const logs = await PingLog.find({ jobId: job._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ logs });
  } catch (error) {
    next(error);
  }
}

async function deleteJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });

    await PingLog.deleteMany({ jobId: job._id });
    await job.deleteOne();
    res.json({ message: 'Job and its logs deleted.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getJobs,
  createJob,
  recordPing,
  getJobLogs,
  deleteJob
};

