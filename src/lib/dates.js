import { format, startOfMonth, getDaysInMonth } from 'date-fns'

// Firestore date key: YYYY-MM-DD
export function dateKey(date = new Date()) {
  return format(date, 'yyyy-MM-dd')
}

export function prettyDate(date = new Date()) {
  return format(date, 'EEEE, MMMM d')
}

export function monthLabel(date = new Date()) {
  return format(date, 'MMMM yyyy')
}

// Returns array of Date objects for every day in the month of `date`.
export function daysInMonthArray(date = new Date()) {
  const start = startOfMonth(date)
  const count = getDaysInMonth(date)
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start)
    d.setDate(i + 1)
    return d
  })
}
