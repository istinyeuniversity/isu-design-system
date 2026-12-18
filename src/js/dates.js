export function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
export function isSameDay(a, b) {
  return !!(a && b
    && a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate());
}
export function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
export function addMonths(d, n) {
  const r = new Date(d);
  const targetMonth = r.getMonth() + n;
  r.setDate(1);
  r.setMonth(targetMonth);
  return r;
}

export function formatDate(date, fmt) {
  const tokens = {
    YYYY: String(date.getFullYear()),
    MM: String(date.getMonth() + 1).padStart(2, '0'),
    DD: String(date.getDate()).padStart(2, '0'),
    M: String(date.getMonth() + 1),
    D: String(date.getDate()),
  };
  return fmt.replace(/YYYY|MM|DD|M|D/g, (m) => tokens[m]);
}

export function parseDate(str, fmt) {
  if (!str) return null;
  const tokens = [];
  let pattern = '';
  let i = 0;
  while (i < fmt.length) {
    if (fmt.startsWith('YYYY', i)) { tokens.push('Y'); pattern += '(\\d{4})'; i += 4; }
    else if (fmt.startsWith('MM', i)) { tokens.push('M'); pattern += '(\\d{1,2})'; i += 2; }
    else if (fmt.startsWith('DD', i)) { tokens.push('D'); pattern += '(\\d{1,2})'; i += 2; }
    else if (fmt[i] === 'M' || fmt[i] === 'D') { tokens.push(fmt[i]); pattern += '(\\d{1,2})'; i++; }
    else { pattern += fmt[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); i++; }
  }
  const re = new RegExp('^' + pattern + '$');
  const m = String(str).trim().match(re);
  if (!m) return null;
  let y = 0, mo = 0, d = 0;
  tokens.forEach((t, idx) => {
    const v = parseInt(m[idx + 1], 10);
    if (t === 'Y') y = v;
    else if (t === 'M') mo = v;
    else if (t === 'D') d = v;
  });
  if (!y || !mo || !d) return null;
  const result = new Date(y, mo - 1, d);
  if (result.getFullYear() !== y || result.getMonth() !== mo - 1 || result.getDate() !== d) {
    return null;
  }
  return result;
}

// Date-only strings describe local calendar days, never UTC instants.
export function parseIsoDate(value) {
  return parseDate(value, 'YYYY-MM-DD');
}

export function toIsoDate(date) {
  return date ? formatDate(date, 'YYYY-MM-DD') : '';
}

export function calendarDay(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(value)) return parseIsoDate(value);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
}
