/* SOC Workbench: pure functions shared by the browser and tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SOC = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const required = ['timestamp', 'source', 'user', 'outcome'];
  function validate(input) {
    if (!Array.isArray(input) || input.length === 0 || input.length > 5000) throw new Error('Provide an array containing 1 to 5,000 events.');
    return input.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`Event ${index + 1} must be an object.`);
      for (const key of required) if (typeof item[key] !== 'string' || !item[key].trim() || item[key].length > 200) throw new Error(`Event ${index + 1}: ${key} must be a non-empty string (max 200 characters).`);
      const timestamp = item.timestamp.trim();
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp) || !Number.isFinite(Date.parse(timestamp))) throw new Error(`Event ${index + 1}: timestamp must be ISO 8601 with a time zone.`);
      const outcome = item.outcome.trim().toLowerCase();
      if (!['failed', 'accepted'].includes(outcome)) throw new Error(`Event ${index + 1}: outcome must be failed or accepted.`);
      return { timestamp: new Date(timestamp).toISOString(), source: item.source.trim(), user: item.user.trim(), outcome };
    }).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }
  // The companion Python analyzer emits a report object with an events array.
  // Its traditional syslog timestamps lack a time zone: require an explicit choice.
  function prepareImport(payload, assumeUtc = false) {
    const records = Array.isArray(payload) ? payload : payload && payload.events;
    if (!Array.isArray(records)) throw new Error('Expected an event array or an SOC analyzer report with an events array.');
    const converted = records.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
      let timestamp = item.timestamp;
      if (typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?$/.test(timestamp)) {
        if (!assumeUtc) throw new Error(`Event ${index + 1} has no time zone. Select the UTC assumption only if correct for this data.`);
        timestamp += 'Z';
      }
      return { timestamp, source: item.source ?? item.source_ip, user: item.user ?? item.account, outcome: item.outcome };
    });
    return validate(converted);
  }
  function detect(events, threshold = 5, minutes = 10) {
    const queues = new Map(), alerted = new Set(), alerts = [];
    for (const event of events) {
      if (event.outcome !== 'failed') continue;
      const ms = Date.parse(event.timestamp), queue = queues.get(event.source) || [];
      while (queue.length && ms - Date.parse(queue[0].timestamp) > minutes * 60000) queue.shift();
      queue.push(event); queues.set(event.source, queue);
      if (queue.length >= threshold && !alerted.has(event.source)) {
        alerts.push({source: event.source, count: queue.length, first: queue[0].timestamp, last: event.timestamp, users: [...new Set(queue.map(x => x.user))]});
        alerted.add(event.source);
      }
    }
    return alerts;
  }
  function summary(events, threshold = 5, minutes = 10) {
    return { total: events.length, failed: events.filter(e => e.outcome === 'failed').length, accepted: events.filter(e => e.outcome === 'accepted').length, sources: new Set(events.map(e => e.source)).size, alerts: detect(events, threshold, minutes) };
  }
  // CSV fields that begin with spreadsheet formulas are prefixed to avoid execution.
  function csvField(value) {
    let field = String(value);
    if (/^[\s\x00-\x1f]*[=+@-]/.test(field)) field = "'" + field;
    return '"' + field.replace(/"/g, '""') + '"';
  }
  function eventsCsv(events) {
    return ['timestamp,outcome,user,source', ...events.map(e => [e.timestamp,e.outcome,e.user,e.source].map(csvField).join(','))].join('\r\n') + '\r\n';
  }
  function sourceSummary(events) {
    const sources = new Map();
    for (const e of events) {
      if (!sources.has(e.source)) sources.set(e.source, {source:e.source, total:0, failed:0, accepted:0, users:new Set()});
      const row = sources.get(e.source); row.total++; row[e.outcome]++; row.users.add(e.user);
    }
    return [...sources.values()].map(row => ({...row, users:[...row.users].sort()})).sort((a,b) => b.total-a.total || a.source.localeCompare(b.source));
  }
  function makeReport(events, note, dataset, threshold = 5, minutes = 10) {
    const stats = summary(events, threshold, minutes);
    return { generated_at: new Date().toISOString(), dataset, description: 'Descriptive triage, not a finding of compromise.', rule: `${threshold} failed sign-ins from one source within ${minutes} minutes; first occurrence per source.`, counts: {events:stats.total, failed:stats.failed, accepted:stats.accepted, sources:stats.sources}, alerts:stats.alerts, analyst_note:note, limitation:'Fictional example or user-provided data; completeness, time zone and event provenance require verification.' };
  }
  return {validate, prepareImport, detect, summary, sourceSummary, eventsCsv, makeReport};
});
