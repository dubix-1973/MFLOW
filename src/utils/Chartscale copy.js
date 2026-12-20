/**
 * Computes a "nice" rounded max value and evenly spaced tick values for a chart axis,
 * based on the actual data range — regardless of whether the max is 90, 120, 950, or 3420.
 *
 * @param {number[]} values - array of raw numeric values (e.g. data.map(d => d.RecordCount))
 * @param {number} divisions - how many equal segments the axis should be split into (default 5)
 * @returns {{ max: number, step: number, ticks: number[] }}
 */
export function getNiceScale(values, divisions = 5) {
  const max = Math.max(0, ...values)

  // Guard against empty/all-zero data
  if (max <= 0) {
    return {
      max: divisions,
      step: 1,
      ticks: Array.from({ length: divisions + 1 }, (_, i) => i),
    }
  }

  const rawStep = max / divisions
  const exponent = Math.floor(Math.log10(rawStep))
  const fraction = rawStep / Math.pow(10, exponent)

  // Round the per-step size UP to the nearest "nice" fraction (1, 2, 2.5, 5, 10)
  // so the resulting max is always >= the actual data max.
  let niceFraction
  if (fraction <= 1) niceFraction = 1
  else if (fraction <= 2) niceFraction = 2
  else if (fraction <= 2.5) niceFraction = 2.5
  else if (fraction <= 5) niceFraction = 5
  else niceFraction = 10

  const step = niceFraction * Math.pow(10, exponent)
  const niceMax = step * divisions

  const ticks = Array.from({ length: divisions + 1 }, (_, i) => i * step)

  return { max: niceMax, step, ticks }
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Generates evenly distributed x-axis points (one per day, or one per month)
 * spanning the date range found in the data.
 *
 * @param {Array<object>} data - array of records containing a date field
 * @param {object} options
 * @param {string} options.dateKey - key to read the date from (default 'StatDate')
 * @param {'auto'|'daily'|'monthly'} options.mode - force a mode, or 'auto' to decide from the range
 * @returns {Array<{ date: Date, label: string }>}
 */
export function getDateAxisPoints(data, { dateKey = 'StatDate', mode = 'auto' } = {}) {
  if (!data || data.length === 0) return []

  const dates = data.map((d) => new Date(d[dateKey])).sort((a, b) => a - b)
  const start = dates[0]
  const end = dates[dates.length - 1]
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24))

  // 30/60/90-day ranges -> daily points. Anything wider (e.g. a full year) -> monthly points.
  const resolvedMode = mode === 'auto' ? (diffDays <= 95 ? 'daily' : 'monthly') : mode

  return resolvedMode === 'daily' ? generateDailyPoints(start, end) : generateMonthlyPoints(start, end)
}

function generateDailyPoints(start, end) {
  const points = []
  const current = new Date(start)
  current.setHours(0, 0, 0, 0)
  const last = new Date(end)
  last.setHours(0, 0, 0, 0)

  while (current <= last) {
    points.push({
      date: new Date(current),
      label: `${current.getDate()}/${current.getMonth() + 1}`, // e.g. "1/8"
    })
    current.setDate(current.getDate() + 1)
  }

  return points
}

function generateMonthlyPoints(start, end) {
  const points = []
  const current = new Date(start.getFullYear(), start.getMonth(), 1)
  const last = new Date(end.getFullYear(), end.getMonth(), 1)

  while (current <= last) {
    points.push({
      date: new Date(current),
      label: `${MONTH_NAMES[current.getMonth()]} ${String(current.getFullYear()).slice(-2)}`, // e.g. "Jan 25"
    })
    current.setMonth(current.getMonth() + 1)
  }

  return points
}

/**
 * Converts a raw value into its y-axis position on a 0-100 scale, matching the
 * SVG viewBox convention where y=0 is the TOP of the chart and y=100 is the BOTTOM.
 *
 * @param {number} value - the raw value (e.g. a RecordCount)
 * @param {number} max - the chart's top value (e.g. scale.max from getNiceScale)
 * @returns {number} y position from 0 (top) to 100 (bottom)
 */
export function getYPosition(value, max) {
  if (!max) return 100
  const clamped = Math.min(Math.max(value, 0), max)
  return 100 - (clamped / max) * 100
}