'use strict';

const CAL_BEGIN = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Fluxer//User Calendars//EN',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH'
].join('\r\n');

const CAL_END = 'END:VCALENDAR';

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatDate(date, allDay = false) {
  const d = new Date(date);
  const datePart = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  if (allDay) return datePart;
  return `${datePart}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function escapeText(value) {
  return String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function eventLines(event) {
  const lines = [
    'BEGIN:VEVENT',
    `UID:${event.uid || event.id || 'event-' + Date.now()}`,
    `DTSTAMP:${formatDate(event.updatedAt || new Date())}`,
    `DTSTART:${formatDate(event.start, event.allDay)}`
  ];

  if (event.end) {
    lines.push(`DTEND:${formatDate(event.end, event.allDay)}`);
  }

  lines.push(`SUMMARY:${escapeText(event.summary || event.title || '')}`);

  if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`);
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
  if (event.url) lines.push(`URL:${escapeText(event.url)}`);

  lines.push('END:VEVENT');
  return lines;
}

function toICalendar(events = [], calendar = {}) {
  const chunks = [
    CAL_BEGIN,
    `X-WR-CALNAME:${escapeText(calendar.name || 'User Calendar')}`,
    `X-WR-CALDESC:${escapeText(calendar.description || '')}`
  ];

  for (const event of events) {
    chunks.push(eventLines(event).join('\r\n'));
  }

  chunks.push(CAL_END);
  return chunks.join('\r\n') + '\r\n';
}

function exportCalendar(calendar = {}) {
  return toICalendar(calendar.events || [], calendar);
}

function exportEvent(event = {}) {
  return toICalendar([event], { name: event.summary || event.title || 'Event' });
}

module.exports = {
  toICalendar,
  exportCalendar,
  exportEvent,
  formatDate
};