const express = require('express');
const { pool: db } = require('../db');

const router = express.Router();

// Register or update a device
router.post('/', async (req, res) => {
  const { push_token, timezone = 'America/New_York' } = req.body;

  if (!push_token) {
    return res.status(400).json({ error: 'push_token is required' });
  }

  const { rows } = await db.query(
    `INSERT INTO devices (push_token, timezone)
     VALUES ($1, $2)
     ON CONFLICT (push_token)
     DO UPDATE SET timezone = $2, updated_at = NOW()
     RETURNING *`,
    [push_token, timezone]
  );

  res.status(201).json(rows[0]);
});

// Get device by push token
router.get('/:push_token', async (req, res) => {
  const { rows } = await db.query(
    `SELECT * FROM devices WHERE push_token = $1`,
    [req.params.push_token]
  );

  if (rows.length === 0) return res.status(404).json({ error: 'Device not found' });
  res.json(rows[0]);
});

module.exports = router;
