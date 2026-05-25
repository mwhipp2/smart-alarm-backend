const express = require('express');
const { runAlarmCheck } = require('../cron');
const { getQuote } = require('../services/markets');

const router = express.Router();

// Manually trigger the alarm check (useful for testing)
router.post('/run', async (req, res) => {
  try {
    await runAlarmCheck();
    res.json({ ok: true, message: 'Alarm check completed — see server logs' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Preview a live quote for a ticker
router.get('/quote/:ticker', async (req, res) => {
  try {
    const quote = await getQuote(req.params.ticker);
    res.json(quote);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
