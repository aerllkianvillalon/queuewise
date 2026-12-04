// The API sends text like "2026-11-27" and "2026-11-27 15:21:00" (UTC+8).
// These helpers make them easy to read without changing the time zone.
export function formatDate(text) {
  const [year, month, day] = text.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day)
    .toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatHour(hour) {
  return `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatTime(text) {
  const [hour, minute] = text.slice(11, 16).split(':');
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? 'AM' : 'PM'}`;
}

export function formatClass({ course, section }) {
  return [course, section].filter(Boolean).join(' ') || 'Not set';
}

// A date in UTC+8 as "YYYY-MM-DD", the same format the database uses.
export function dateInManila(daysAgo = 0) {
  const msPerDay = 24 * 60 * 60 * 1000;
  return new Date(Date.now() + 8 * 60 * 60 * 1000 - daysAgo * msPerDay).toISOString().slice(0, 10);
}
