// Schedule logic and defaults.
// Block categories drive color coding throughout the app.

export const CATEGORY = {
  prayer: { key: 'prayer', label: 'Prayer', color: '#14b8a6', emoji: '🟢' },
  quran: { key: 'quran', label: 'Quran', color: '#a855f7', emoji: '🟣' },
  arabic: { key: 'arabic', label: 'Arabic', color: '#f59e0b', emoji: '🟡' },
  work: { key: 'work', label: 'Work', color: '#3b82f6', emoji: '🔵' },
  reading: { key: 'reading', label: 'Reading', color: '#f87171', emoji: '🔴' },
  rest: { key: 'rest', label: 'Rest', color: '#9ca3af', emoji: '⚫' },
}

// Tailwind-friendly classes per category (used for badges / blocks).
export const CATEGORY_CLASSES = {
  prayer: { bg: 'bg-teal-50', border: 'border-teal-400', text: 'text-teal-700', dot: 'bg-teal-500' },
  quran: { bg: 'bg-purple-50', border: 'border-purple-400', text: 'text-purple-700', dot: 'bg-purple-500' },
  arabic: { bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-700', dot: 'bg-amber-500' },
  work: { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700', dot: 'bg-blue-500' },
  reading: { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700', dot: 'bg-red-400' },
  rest: { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-600', dot: 'bg-gray-400' },
}

// Buffer days pre-set for each month.
export const DEFAULT_BUFFER_DAYS = [7, 14, 15, 21, 22, 28, 29, 30]

// Default prayer times for Coimbatore, Tamil Nadu (24h "HH:MM").
export const DEFAULT_PRAYER_TIMES = {
  fajr: '05:00',
  dhuhr: '12:30',
  asr: '16:00',
  maghrib: '19:00',
  isha: '20:30',
}

// Convert "H:MM" / "HH:MM" to minutes since midnight.
export function toMinutes(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

// Format minutes since midnight to "h:mm AM/PM".
export function fromMinutes(mins) {
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const ampm = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`
}

// Format a time range from "HH:MM" strings to display.
export function formatRange(start, end) {
  return `${fromMinutes(toMinutes(start))} – ${fromMinutes(toMinutes(end))}`
}

// Build a stable id for a block so done-state survives reordering.
function blockId(start, category) {
  return `${start}-${category}`
}

// Regular day template — 4:00 AM to 10:00 PM.
function regularDayBlocks() {
  return [
    { start: '04:00', end: '04:30', title: 'Morning routine', subtitle: 'Wake, wudu, water', category: 'rest' },
    { start: '04:30', end: '05:15', title: 'Fajr prayer + revision', subtitle: 'Salah and Quran review', category: 'prayer' },
    { start: '05:15', end: '06:00', title: 'Quran new page', subtitle: "Today's memorization page", category: 'quran' },
    { start: '06:00', end: '07:30', title: 'Arabic course', subtitle: 'Lesson + practice', category: 'arabic' },
    { start: '07:30', end: '09:00', title: 'Breakfast + personal', subtitle: 'Eat, plan the day', category: 'rest' },
    { start: '09:00', end: '12:30', title: 'Deep work block 1', subtitle: 'Freelance focus', category: 'work' },
    { start: '12:30', end: '13:30', title: 'Dhuhr + lunch', subtitle: 'Salah and meal', category: 'prayer' },
    { start: '13:30', end: '16:00', title: 'Deep work block 2', subtitle: 'Freelance focus', category: 'work' },
    { start: '16:00', end: '16:30', title: 'Asr prayer', subtitle: 'Salah', category: 'prayer' },
    { start: '16:30', end: '18:00', title: 'Admin / light work', subtitle: 'Emails, invoices, calls', category: 'work' },
    { start: '18:00', end: '19:00', title: 'Family time', subtitle: 'Connect & rest', category: 'rest' },
    { start: '19:00', end: '19:30', title: 'Maghrib prayer', subtitle: 'Salah', category: 'prayer' },
    { start: '19:30', end: '20:30', title: 'Book reading', subtitle: 'Nightly reading block', category: 'reading' },
    { start: '20:30', end: '21:00', title: 'Isha prayer', subtitle: 'Salah', category: 'prayer' },
    { start: '21:00', end: '22:00', title: 'Wind down', subtitle: 'Reflect, sleep prep', category: 'rest' },
  ]
}

// Buffer day template — no new Quran page (extended revision), no Arabic, longer work window.
function bufferDayBlocks() {
  return [
    { start: '04:00', end: '04:30', title: 'Morning routine', subtitle: 'Wake, wudu, water', category: 'rest' },
    { start: '04:30', end: '05:15', title: 'Fajr prayer + revision', subtitle: 'Salah and Quran review', category: 'prayer' },
    { start: '05:15', end: '07:30', title: 'Extended Quran revision', subtitle: 'Consolidate — no new page today', category: 'quran' },
    { start: '07:30', end: '09:00', title: 'Breakfast + personal', subtitle: 'Eat, plan the day', category: 'rest' },
    { start: '09:00', end: '12:30', title: 'Deep work block 1', subtitle: 'Freelance focus', category: 'work' },
    { start: '12:30', end: '13:30', title: 'Dhuhr + lunch', subtitle: 'Salah and meal', category: 'prayer' },
    { start: '13:30', end: '16:00', title: 'Deep work block 2', subtitle: 'Freelance focus', category: 'work' },
    { start: '16:00', end: '16:30', title: 'Asr prayer', subtitle: 'Salah', category: 'prayer' },
    { start: '16:30', end: '18:00', title: 'Extended work window', subtitle: 'Catch-up / deep work', category: 'work' },
    { start: '18:00', end: '19:00', title: 'Family time', subtitle: 'Connect & rest', category: 'rest' },
    { start: '19:00', end: '19:30', title: 'Maghrib prayer', subtitle: 'Salah', category: 'prayer' },
    { start: '19:30', end: '20:30', title: 'Book reading', subtitle: 'Nightly reading block', category: 'reading' },
    { start: '20:30', end: '21:00', title: 'Isha prayer', subtitle: 'Salah', category: 'prayer' },
    { start: '21:00', end: '22:00', title: 'Wind down', subtitle: 'Reflect, sleep prep', category: 'rest' },
  ]
}

// Apply user-configured prayer times to the prayer blocks' display.
// We keep the template's block ordering but override prayer start times where it makes sense.
function applyPrayerTimes(blocks, prayerTimes) {
  if (!prayerTimes) return blocks
  return blocks.map((b) => {
    // Match prayer blocks by title keyword and override start time.
    const map = {
      'Fajr prayer + revision': prayerTimes.fajr,
      'Dhuhr + lunch': prayerTimes.dhuhr,
      'Asr prayer': prayerTimes.asr,
      'Maghrib prayer': prayerTimes.maghrib,
      'Isha prayer': prayerTimes.isha,
    }
    if (b.category === 'prayer' && map[b.title]) {
      return { ...b, prayerTime: map[b.title] }
    }
    return b
  })
}

/**
 * Build the schedule for a given day.
 * @param {Object} opts
 * @param {boolean} opts.isBuffer - whether this is a buffer day
 * @param {Object} opts.prayerTimes - configured prayer times
 * @param {Object} opts.doneMap - { [blockId]: true } persisted done state
 * @returns {Array} blocks with id + done attached
 */
export function buildSchedule({ isBuffer = false, prayerTimes = DEFAULT_PRAYER_TIMES, doneMap = {} } = {}) {
  let blocks = isBuffer ? bufferDayBlocks() : regularDayBlocks()
  blocks = applyPrayerTimes(blocks, prayerTimes)
  return blocks.map((b) => {
    const id = blockId(b.start, b.category)
    return { ...b, id, done: !!doneMap[id] }
  })
}

// Determine if a given day-of-month is a buffer day, honoring manual overrides.
// overrides: { [dayNumber]: boolean } — explicit user toggle wins over defaults.
export function isBufferDay(dayNumber, overrides = {}) {
  if (Object.prototype.hasOwnProperty.call(overrides, dayNumber)) {
    return !!overrides[dayNumber]
  }
  return DEFAULT_BUFFER_DAYS.includes(dayNumber)
}

// Compute completion percent for a day's blocks.
export function completionPercent(blocks) {
  if (!blocks || blocks.length === 0) return 0
  const done = blocks.filter((b) => b.done).length
  return Math.round((done / blocks.length) * 100)
}
