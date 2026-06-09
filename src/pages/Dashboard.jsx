import { useMemo } from 'react'
import { format } from 'date-fns'
import { useClock, nowMinutes } from '../hooks/useClock'
import { useAppData } from '../hooks/useAppData'
import { useDailyLog } from '../hooks/useDailyLog'
import { dateKey, prettyDate } from '../lib/dates'
import {
  buildSchedule,
  isBufferDay,
  toMinutes,
  completionPercent,
  CATEGORY,
} from '../lib/schedule'
import ProgressRing from '../components/ProgressRing'
import BlockCard from '../components/BlockCard'

export default function Dashboard() {
  const now = useClock()
  const today = new Date()
  const key = dateKey(today)
  const { settings, books, loading } = useAppData()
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

  // --- Metrics ---
  // Work hours done today: sum durations of completed 'work' blocks.
  const workHoursDone = useMemo(() => {
    const mins = blocks
      .filter((b) => b.category === 'work' && b.done)
      .reduce((acc, b) => acc + (toMinutes(b.end) - toMinutes(b.start)), 0)
    return Math.round((mins / 60) * 10) / 10
  }, [blocks])

  const totalWorkHours = useMemo(() => {
    const mins = blocks
      .filter((b) => b.category === 'work')
      .reduce((acc, b) => acc + (toMinutes(b.end) - toMinutes(b.start)), 0)
    return Math.round((mins / 60) * 10) / 10
  }, [blocks])

  // Books finished this month.
  const monthPrefix = format(today, 'yyyy-MM')
  const booksThisMonth = books.filter(
    (b) => b.status === 'finished' && (b.endDate || '').startsWith(monthPrefix)
  ).length

  // Quran pages this month — approx from plan (1 page/day) capped at today's date.
  // We surface current page from settings as the lifetime counter, and day-of-month as month progress.
  const quranPagesThisMonth = today.getDate() // 1 page/day plan
  const quranTarget = 30 // ~ pages in a month

  const dayPct = completionPercent(blocks)

  // Quick-tap categories: first not-done block per category for fast logging.
  const quickCats = ['prayer', 'quran', 'arabic', 'work', 'reading']

  if (loading) {
    return <div className="p-6 text-sm text-gray-400">Loading your day…</div>
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      {/* Header + clock */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Today</h1>
          <p className="text-sm text-gray-400">{prettyDate(today)}</p>
          {buffer && (
            <span className="mt-1 inline-block rounded-full bg-pink-100 px-2 py-0.5 text-[11px] font-medium text-pink-600">
              Buffer day — extended revision
            </span>
          )}
        </div>
        <div className="text-right">
          <div className="font-mono text-2xl font-semibold tabular-nums text-gray-800">
            {format(now, 'h:mm')}
            <span className="text-base text-gray-400">{format(now, ':ss a')}</span>
          </div>
          <p className="text-xs text-gray-400">{dayPct}% of day done</p>
        </div>
      </div>

      {/* Progress rings */}
      <div className="mb-6 grid grid-cols-3 gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <ProgressRing
          value={quranPagesThisMonth}
          max={quranTarget}
          color={CATEGORY.quran.color}
          label="Quran pages"
          sublabel={`/ ${quranTarget}`}
        />
        <ProgressRing
          value={booksThisMonth}
          max={2}
          color={CATEGORY.reading.color}
          label="Books / mo"
          sublabel="/ 2"
        />
        <ProgressRing
          value={workHoursDone}
          max={totalWorkHours || 1}
          color={CATEGORY.work.color}
          label="Work hrs"
          sublabel={`/ ${totalWorkHours}`}
        />
      </div>

      {/* Quick-tap */}
      <div className="mb-6">
        <h2 className="mb-2 text-sm font-semibold text-gray-700">Quick log</h2>
        <div className="flex flex-wrap gap-2">
          {quickCats.map((cat) => {
            const target = blocks.find((b) => b.category === cat && !b.done)
            const allDone = !target
            const c = CATEGORY[cat]
            return (
              <button
                key={cat}
                disabled={allDone}
                onClick={() => target && toggle(target.id, true)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                  allDone
                    ? 'border-gray-200 bg-gray-50 text-gray-300'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-teal-300 hover:bg-teal-50'
                }`}
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                {c.label}
                {allDone && ' ✓'}
              </button>
            )
          })}
        </div>
      </div>

      {/* Today's schedule */}
      <div>
        <h2 className="mb-2 text-sm font-semibold text-gray-700">Today’s schedule</h2>
        <div className="space-y-2">
          {blocks.map((b) => (
            <BlockCard
              key={b.id}
              block={b}
              current={currentBlock?.id === b.id}
              onToggle={toggle}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
