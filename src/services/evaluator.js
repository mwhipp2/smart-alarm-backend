function evaluateRules(rules, marketData) {
  const triggered = [];
  const defaultTimes = [];

  for (const rule of rules) {
    const quote = marketData[rule.ticker];
    if (!quote) continue;

    const pct = quote.changePercent;
    const conditionMet =
      (rule.condition === 'down' && pct <= -rule.threshold) ||
      (rule.condition === 'up'   && pct >=  rule.threshold);

    if (conditionMet) {
      triggered.push({ rule, quote, changePercent: pct });
    } else if (rule.default_alarm_time) {
      defaultTimes.push({ rule, quote, changePercent: pct });
    }
  }

  if (triggered.length > 0) {
    triggered.sort((a, b) => a.rule.alarm_time.localeCompare(b.rule.alarm_time));
    const { rule, quote, changePercent } = triggered[0];
    const direction = changePercent >= 0 ? 'up' : 'down';
    return {
      alarmTime: rule.alarm_time,
      reason: `${quote.name} is ${direction} ${Math.abs(changePercent).toFixed(2)}% — ${rule.name}`,
      triggered,
    };
  }

  if (defaultTimes.length > 0) {
    defaultTimes.sort((a, b) =>
      a.rule.default_alarm_time.localeCompare(b.rule.default_alarm_time)
    );
    const { rule } = defaultTimes[0];
    return {
      alarmTime: rule.default_alarm_time,
      reason: 'No conditions met — default alarm',
      triggered: [],
    };
  }

  return { alarmTime: null, reason: 'No rules matched', triggered: [] };
}

module.exports = { evaluateRules };
