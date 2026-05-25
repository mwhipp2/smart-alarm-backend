require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { migrate } = require('./db');
const { startCron } = require('./cron');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/devices', require('./routes/devices'));
app.use('/rules',   require('./routes/rules'));
app.use('/trigger', require('./routes/trigger'));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

migrate()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Smart Alarm backend running on port ${PORT}`);
      startCron();
    });
  })
  .catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
