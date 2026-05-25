const express = require('express');
const { pool: db } = require('../db');
const { TICKERS } = require('../services/markets');

const router = express.Router();

// List all rules for a device
router.get('/', async (req, res) => {
  const { device_id } = req.query;
  if (!device_id) return res.status(400).json({ error: 'device_id is required' });

  const { rows } = await db.query(
    `SELECT * FROM rules WHERE device_id = $1 ORDER BY created_at`,
    [device_id]
  );
  res.json(rows);
});

// Create a rule
router.post('/', async (req, res) => {
  const {
    device_id,
    name,
    ticker,
    condition,
    threshold,
    alarm_time,
    default_alarm_time,
  } = req.body;

  if (!device_id || !name || !ticker || !condition || !threshold || !alarm_time) {
    return res.status(400).json({ error: 'device_id, name, ticker, condition, threshold, alarm_time are required' });
  }

  if (!['up', 'down'].includes(condition)) {
    return res.status(400).json({ error: 'condition must be "up" or "down"' });
  }

  if (!TICKERS[ticker]) {
    return res.status(400).json({
      error: `Unsupported ticker. Supported: ${Object.keys(TICKERS).join(', ')}`,
    });
  }

  const { rows } = await db.query(
    `INSERT INTO rules (device_id, name, ticker, condition, threshold, alarm_time, default_alarm_time)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [device_id, name, ticker, condition, threshold, alarm_time, default_alarm_time || null]
  );

  res.status(201).json(rows[0]);
});

// Update a rule
router.patch('/:id', async (req, res) => {
  const allowed = ['name', 'ticker', 'condition', 'threshold', 'alarm_time', 'default_alarm_time', 'active'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => allowed.includes(k))
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  const setClauses = Object.keys(updates).map((k, i) => `${k} = $${i + 2}`).join(', ');
  const values = [req.params.id, ...Object.values(updates)];

  const { rows } = await db.query(
    `UPDATE rules SET ${setClauses}, updated_at = NOW() WHERE id = $1 RETURNING *`,
    values
  );

  if (rows.length === 0) return res.status(404).json({ error: 'Rule not found' });
  res.json(rows[0]);
});

// Delete a rule
router.delete('/:id', async (req, res) => {
  const { rowCount } = await db.query(`DELETE FROM rules WHERE id = $1`, [req.params.id]);
  if (rowCount === 0) return res.status(404).json({ error: 'Rule not found' });
  res.status(204).send();
});

// List supported tickers
router.get('/tickers', (_req, res) => {
  res.json(TICKERS);
});

module.exports = router;
