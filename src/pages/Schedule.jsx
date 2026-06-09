import { useMemo } from 'react'
import { useClock, nowMinutes } from '../hooks/useClock'
import { useAppData } from '../hooks/useAppData'
import { useDailyLog } from '../hooks/useDailyLog'
import { dateKey, prettyDate } from '../lib/dates'
import {
  buildSchedule,
  isBufferDay,
  toMinutes,
  completionPercent,
} from '../lib/schedule'
import BlockCard from '../components/BlockCard'

export default function Schedule() {
  const now = useClock()
  const today = new Date()
  const key = dateKey(today)
  const { settings, loading } = useAppData()
  const { doneMap, toggle } = useDailyLog(key)

  const buffer = isBufferDay(today.getDate(), settings.bufferOverrides)

  const blocks = useMemo(
    () =>
      buildSchedule({
        isBuffer: buffer,
        prayerTimes: settings.prayerTimes,
        doneMap,
      }),
    [buffer, settings.prayerTimes, doneMap]
  )

  const curMin = nowMinutes(now)
  const currentBlock = blocks.find(
    (b) => curMin >= toMinutes(b.start) && curMin < toMinutes(b.end)
  )
  const pct = completionPercent(blocks)

  if (loading) return <div className="p-6 text-sm text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Schedule</h1>
          <p className="text-sm text-gray-400">{prettyDate(today)}</p>
        </div>
        <div className="text-right">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
              buffer ? 'bg-pink-100 text-pink-600' : 'bg-green-100 text-green-600'
            }`}
          >
            {buffer ? 'Buffer day' : 'Regular day'}
          </span>
          <p className="mt-1 text-xs text-gray-400">{pct}% complete</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative space-y-2">
        {blocks.map((b) => {
          const isPast = curMin >= toMinutes(b.end)
          return (
            <div key={b.id} className="flex gap-3">
              {/* Time gutter */}
              <div className="w-12 flex-none pt-3 text-right text-[11px] font-medium text-gray-400">
                {labelTime(b.start)}
              </div>
              <div className={`flex-1 ${isPast && !b.done ? 'opacity-90' : ''}`}>
                <BlockCard
                  block={b}
                  current={currentBlock?.id === b.id}
                  onToggle={toggle}
                />
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-6 text-center text-xs text-gray-300">
        Day runs 4:00 AM – 10:00 PM
      </p>
    </div>
  )
}

function labelTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const ampm = h >= 12 ? 'p' : 'a'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${h12}${ampm}` : `${h12}:${String(m).padStart(2, '0')}${ampm}`
}
