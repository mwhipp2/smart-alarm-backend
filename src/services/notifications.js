const { Expo } = require('expo-server-sdk');

const expo = new Expo();

function formatTime(pgTime) {
  // pgTime arrives as "HH:MM:SS" or "HH:MM:SS.mmm"
  const [h, m] = pgTime.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 || 12;
  return `${display}:${m} ${ampm}`;
}

async function sendAlarmNotification(pushToken, { alarmTime, reason, triggered }) {
  if (!Expo.isExpoPushToken(pushToken)) {
    throw new Error(`Invalid Expo push token: ${pushToken}`);
  }

  const timeStr = formatTime(alarmTime);

  const message = {
    to: pushToken,
    sound: 'default',
    title: `Alarm set for ${timeStr}`,
    body: reason,
    data: {
      alarmTime,
      reason,
      triggered: triggered.map(({ rule, changePercent }) => ({
        id: rule.id,
        name: rule.name,
        ticker: rule.ticker,
        changePercent,
      })),
    },
    priority: 'high',
    channelId: 'alarm',
    // Wakes the app in background so it can schedule the local alarm notification
    _contentAvailable: true,
  };

  const [ticket] = await expo.sendPushNotificationsAsync([message]);

  if (ticket.status === 'error') {
    throw new Error(`Push failed: ${ticket.message}`);
  }

  return ticket;
}

module.exports = { sendAlarmNotification };
