export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function toId(value, label = 'id') {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new HttpError(400, `Invalid ${label}.`);
  }
  return number;
}

// Account rules, shared by registration, staff accounts and password change.
export function toUsername(value) {
  const username = toText(value, 'Username', 50);
  if (!/^[A-Za-z0-9._-]{3,50}$/.test(username)) {
    throw new HttpError(400, 'Username needs 3 or more letters, numbers, dots, dashes or underscores.');
  }
  return username;
}

// One account per student number. Stored in capitals so "ab-1" and "AB-1" match.
export function toStudentNumber(value) {
  const number = toText(value, 'Student number', 20).toUpperCase();
  if (!/^[A-Z0-9-]{4,20}$/.test(number)) {
    throw new HttpError(400, 'Student number needs 4 to 20 letters, numbers or dashes.');
  }
  return number;
}

// Passwords are never trimmed: spaces are part of the password.
// bcrypt only reads the first 72 bytes, so longer ones are rejected.
export function toNewPassword(value, label = 'Password') {
  if (typeof value !== 'string' || value.length < 8 || Buffer.byteLength(value) > 72) {
    throw new HttpError(400, `${label} must be 8 to 72 characters.`);
  }
  return value;
}

// Accepts only real dates written as YYYY-MM-DD.
export function toDate(value) {
  const ok = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value))
    && new Date(value).toISOString().startsWith(value);
  if (!ok) throw new HttpError(400, 'Invalid date.');
  return value;
}

export function toText(value, label, max) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > max) {
    throw new HttpError(400, `${label} is required (up to ${max} characters).`);
  }
  return text;
}
