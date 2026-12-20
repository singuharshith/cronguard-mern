require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const jobRoutes = require('./routes/jobRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/jobs', jobRoutes);
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});
app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`CronGuard API listening on port ${port}.`);
    });
  })
  .catch((error) => {
    console.error('Unable to start CronGuard API:', error.message);
    process.exitCode = 1;
  });

