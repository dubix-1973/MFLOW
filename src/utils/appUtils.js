// utils/appUtils.js

////////////////////////////////////////////////////////////////////////////////////
// VALIDATING PATIENT ID FORMAT (FN | LN | DD | MM | YYYY) e.g. JD15031985
////////////////////////////////////////////////////////////////////////////////////
export function validateIdentification(value, { required = true } = {}) {
  const s = String(value ?? '')
  if (!s) return required ? { valid: false, error: 'Required' } : { valid: true, error: '' }

  // each box is capped at its max length, so 10 characters means every box is full
  if (s.length !== 10) return { valid: false, error: 'Fill in all the fields' }

  const m = /^(\p{L})(\p{L})(\d{2})(\d{2})(\d{4})$/u.exec(s)
  if (!m) return { valid: false, error: 'Invalid characters' }

  const day = Number(m[3])
  const month = Number(m[4])
  const year = Number(m[5])

  // new Date(1985, 1, 30) rolls over to March, so compare the parts back
  const date = new Date(year, month - 1, day)
  const real =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  if (!real) return { valid: false, error: 'Invalid date' }
  if (year < 1900) return { valid: false, error: 'Invalid year' }
  if (date > new Date()) return { valid: false, error: 'Date cannot be in the future' }

  return { valid: true, error: '' }
}

export function isValidEmail(email) {
  if (typeof email !== 'string' || email.length > 254) return false
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email.trim())
}

