const express = require('express');
const {
  getJobs,
  createJob,
  recordPing,
  getJobLogs,
  deleteJob
} = require('../controllers/jobController');

const router = express.Router();

router.route('/')
  .get(getJobs)
  .post(createJob);

router.post('/:id/ping', recordPing);
router.get('/:id/logs', getJobLogs);
router.delete('/:id', deleteJob);

module.exports = router;

