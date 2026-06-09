import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { useAppData } from '../hooks/useAppData'
import { useMonthLogs } from '../hooks/useMonthLogs'
import { dateKey, monthLabel, daysInMonthArray } from '../lib/dates'
import { buildSchedule, isBufferDay } from '../lib/schedule'
import DayDetail from '../components/DayDetail'

// A "book-finish day" is the last day of each 2-week reading cycle.
// Plan: 1 book / 2 weeks → days 14 and 28 are finish days.
const BOOK_FINISH_DAYS = [14, 28]

export default function Calendar() {
  const today = new Date()
  const [monthDate, setMonthDate] = useState(today)
  const [selected, setSelected] = useState(null)
  const { settings, loading } = useAppData()
  const logs = useMonthLogs(monthDate)

  const days = useMemo(() => daysInMonthArray(monthDate), [monthDate])

  // Leading blank cells so the 1st lines up with its weekday (Sun=0).
  const firstWeekday = days[0].getDay()

  const changeMonth = (delta) => {
    const d = new Date(monthDate)
    d.setDate(1)
    d.setMonth(d.getMonth() + delta)
    setMonthDate(d)
  }

  // Per-day completion %.
  function dayPercent(date) {
    const log = logs[dateKey(date)]
    if (!log || !log.blocks) return 0
    const buffer = isBufferDay(date.getDate(), settings.bufferOverrides)
    const total = buildSchedule({ isBuffer: buffer, prayerTimes: settings.prayerTimes }).length
    const done = Object.values(log.blocks).filter(Boolean).length
    return total ? Math.round((Math.min(done, total) / total) * 100) : 0
  }

  function dayType(date) {
    const n = date.getDate()
    if (BOOK_FINISH_DAYS.includes(n)) return 'book'
    if (isBufferDay(n, settings.bufferOverrides)) return 'buffer'
    return 'regular'
  }

  if (loading) return <div className="p-6 text-sm text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      {/* Month header */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{monthLabel(monthDate)}</h1>
        <div className="flex gap-1">
          <button onClick={() => changeMonth(-1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50">‹</button>
          <button onClick={() => setMonthDate(today)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50">Today</button>
          <button onClick={() => changeMonth(1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50">›</button>
        </div>
      </div>

      {/* Legend */}
      <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-gray-500">
        <Legend color="bg-green-400" label="Regular" />
        <Legend color="bg-pink-400" label="Buffer" />
        <Legend color="bg-purple-400" label="Book-finish" />
      </div>

      {/* Weekday header */}
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-gray-400">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: firstWeekday }).map((_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map((date) => {
          const type = dayType(date)
          const pct = dayPercent(date)
          const isToday = dateKey(date) === dateKey(today)
          const ring = {
            regular: 'border-green-200',
            buffer: 'border-pink-300 bg-pink-50',
            book: 'border-purple-300 bg-purple-50',
          }[type]
          const dot = {
            regular: 'bg-green-400',
            buffer: 'bg-pink-400',
            book: 'bg-purple-400',
          }[type]

          return (
            <button
              key={dateKey(date)}
              onClick={() => setSelected(date)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border ${ring} p-1 transition hover:shadow-sm ${
                isToday ? 'ring-2 ring-teal-400' : ''
              }`}
            >
              <span className={`absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${dot}`} />
              <span className="text-sm font-medium text-gray-700">{date.getDate()}</span>
              {pct > 0 && (
                <span className="mt-0.5 rounded-full bg-gray-100 px-1.5 text-[9px] font-semibold text-gray-500">
                  {pct}%
                </span>
              )}
            </button>
          )
        })}
      </div>

      {selected && (
        <DayDetail date={selected} settings={settings} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}

function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  )
}
