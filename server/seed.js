require('dotenv').config();

const mongoose = require('mongoose');
const Job = require('./models/Job');
const PingLog = require('./models/PingLog');

const MINUTE_MS = 60 * 1000;
const LOG_COUNT = 25;

const now = Date.now();

const jobDefinitions = [
  {
    name: 'Nightly database backup',
    service: 'storage-api',
    scheduleLabel: 'Every night at 2 AM',
    intervalMinutes: 1440,
    graceMinutes: 30,
    lastPingAt: new Date(now - 3 * 60 * MINUTE_MS),
    lastStatus: 'healthy',
    logPattern: ['success', 'success', 'success', 'success', 'success', 'success', 'success', 'failure']
  },
  {
    name: 'Billing reconciliation',
    service: 'billing-api',
    scheduleLabel: 'Every 15 min',
    intervalMinutes: 15,
    graceMinutes: 2,
    lastPingAt: new Date(now - 6 * MINUTE_MS),
    lastStatus: 'healthy',
    logPattern: ['success', 'success', 'success', 'success', 'failure', 'success', 'success', 'success']
  },
  {
    name: 'Warehouse data sync',
    service: 'analytics-worker',
    scheduleLabel: 'Every 30 min',
    intervalMinutes: 30,
    graceMinutes: 5,
    lastPingAt: new Date(now - 55 * MINUTE_MS),
    lastStatus: 'healthy',
    logPattern: ['success', 'success', 'success', 'failure', 'success', 'success', 'success', 'success']
  },
  {
    name: 'Customer digest',
    service: 'notification-service',
    scheduleLabel: 'Every hour',
    intervalMinutes: 60,
    graceMinutes: 10,
    lastPingAt: new Date(now - 78 * MINUTE_MS),
    lastStatus: 'healthy',
    logPattern: ['success', 'success', 'failure', 'success', 'success', 'success', 'success', 'success']
  },
  {
    name: 'Payment retry queue',
    service: 'payments-api',
    scheduleLabel: 'Every 10 min',
    intervalMinutes: 10,
    graceMinutes: 2,
    lastPingAt: new Date(now - 4 * MINUTE_MS),
    lastStatus: 'failing',
    logPattern: ['failure', 'failure', 'failure', 'success', 'failure', 'success', 'failure', 'failure']
  },
  {
    name: 'Compliance report',
    service: 'reporting-svc',
    scheduleLabel: 'Every Monday at 6 AM',
    intervalMinutes: 10080,
    graceMinutes: 60,
    lastPingAt: null,
    lastStatus: 'pending',
    logPattern: []
  }
];

function makeMessage(status, name, index) {
  if (status === 'success') {
    const messages = [
      'Completed successfully',
      'Output committed to storage',
      'Execution window completed',
      'Task completed with no errors'
    ];
    return `${messages[index % messages.length]} — ${name}`;
  }

  const failures = [
    'Upstream timeout after retry',
    'Database connection was unavailable',
    'Destination service returned 503',
    'Execution exceeded the configured window'
  ];
  return `${failures[index % failures.length]} — ${name}`;
}

function makeDuration(status, index) {
  if (status === 'failure') {
    return 2200 + ((index * 397) % 7200);
  }
  return 180 + ((index * 713) % 4800);
}

async function seed() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is required. Add it to server/.env.');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected.');

  await Promise.all([
    Job.deleteMany({}),
    PingLog.deleteMany({})
  ]);

  const jobs = await Job.insertMany(jobDefinitions.map(({ logPattern, ...job }) => job));
  const logs = [];

  jobs.forEach((job, jobIndex) => {
    const definition = jobDefinitions[jobIndex];
    if (!definition.logPattern.length) return;

    for (let index = 0; index < LOG_COUNT; index += 1) {
      const status = definition.logPattern[index % definition.logPattern.length];
      const createdAt = new Date(
        job.lastPingAt.getTime() - (index * job.intervalMinutes * MINUTE_MS)
      );

      logs.push({
        jobId: job._id,
        status,
        durationMs: makeDuration(status, index + jobIndex),
        message: makeMessage(status, job.name, index + jobIndex),
        createdAt
      });
    }
  });

  await PingLog.insertMany(logs);

  console.log(`Seeded ${jobs.length} jobs and ${logs.length} ping logs.`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
  })
  .catch(async (error) => {
    console.error('Seeding failed:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  });

