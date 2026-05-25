const cron = require('node-cron');
const { pool: db } = require('./db');
const { getQuotes } = require('./services/markets');
const { evaluateRules } = require('./services/evaluator');
const { sendAlarmNotification } = require('./services/notifications');

async function runAlarmCheck() {
  console.log(`[${new Date().toISOString()}] Running alarm check...`);

  // Fetch all devices that have at least one active rule
  const { rows: devices } = await db.query(`
    SELECT DISTINCT d.id, d.push_token
    FROM devices d
    JOIN rules r ON r.device_id = d.id
    WHERE r.active = true
  `);

  if (devices.length === 0) {
    console.log('No active devices.');
    return;
  }

  // Collect all unique tickers across all active rules
  const { rows: allRules } = await db.query(`
    SELECT ticker FROM rules WHERE active = true
  `);
  const tickers = [...new Set(allRules.map(r => r.ticker))];

  // Fetch market data once for all tickers
  const marketData = await getQuotes(tickers);
  console.log('Market data fetched:', Object.keys(marketData).join(', '));

  // Evaluate rules and notify each device
  for (const device of devices) {
    try {
      const { rows: rules } = await db.query(
        `SELECT * FROM rules WHERE device_id = $1 AND active = true ORDER BY alarm_time`,
        [device.id]
      );

      const result = evaluateRules(rules, marketData);

      if (!result.alarmTime) {
        console.log(`Device ${device.id}: no alarm time determined, skipping.`);
        continue;
      }

      await sendAlarmNotification(device.push_token, result);
      console.log(`Device ${device.id}: notified — alarm at ${result.alarmTime} (${result.reason})`);
    } catch (err) {
      console.error(`Device ${device.id}: error —`, err.message);
    }
  }

  console.log(`[${new Date().toISOString()}] Alarm check complete.`);
}

function startCron() {
  const schedule = process.env.CRON_SCHEDULE || '0 9 * * *';
  console.log(`Cron scheduled: "${schedule}" (UTC)`);

  cron.schedule(schedule, runAlarmCheck, { timezone: 'UTC' });
}

module.exports = { startCron, runAlarmCheck };
