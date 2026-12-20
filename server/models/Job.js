const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    service: {
      type: String,
      required: true,
      trim: true
    },
    scheduleLabel: {
      type: String,
      required: true,
      trim: true
    },
    intervalMinutes: {
      type: Number,
      required: true,
      min: 1
    },
    graceMinutes: {
      type: Number,
      default: 2,
      min: 0
    },
    lastPingAt: {
      type: Date,
      default: null
    },
    lastStatus: {
      type: String,
      enum: ['healthy', 'failing', 'pending'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);

