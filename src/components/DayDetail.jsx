import { useMemo } from 'react'
import { useDailyLog } from '../hooks/useDailyLog'
import { dateKey, prettyDate } from '../lib/dates'
import { buildSchedule, isBufferDay, completionPercent } from '../lib/schedule'
import BlockCard from './BlockCard'

// Slide-over / modal showing a single day's schedule + log.
export default function DayDetail({ date, settings, onClose }) {
  const key = dateKey(date)
  const { doneMap, toggle } = useDailyLog(key)
  const buffer = isBufferDay(date.getDate(), settings.bufferOverrides)

  const blocks = useMemo(
    () => buildSchedule({ isBuffer: buffer, prayerTimes: settings.prayerTimes, doneMap }),
    [buffer, settings.prayerTimes, doneMap]
  )
  const pct = completionPercent(blocks)

  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Panel */}
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-gray-100 p-4">
          <div>
            <h2 className="text-lg font-semibold">{prettyDate(date)}</h2>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  buffer ? 'bg-pink-100 text-pink-600' : 'bg-green-100 text-green-600'
                }`}
              >
                {buffer ? 'Buffer day' : 'Regular day'}
              </span>
              <span className="text-xs text-gray-400">{pct}% complete</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {blocks.map((b) => (
            <BlockCard key={b.id} block={b} onToggle={toggle} />
          ))}
        </div>
      </div>
    </div>
  )
}
