import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../hooks/useAppData'
import { useDailyLog } from '../hooks/useDailyLog'
import {
  saveSettings,
  addBook,
  updateBook,
  deleteBook,
  addProject,
  updateProject,
  deleteProject,
} from '../lib/firestore'
import {
  isBufferDay,
  buildSchedule,
  completionPercent,
  DEFAULT_PRAYER_TIMES,
} from '../lib/schedule'
import { dateKey } from '../lib/dates'

const PRAYERS = [
  ['fajr', 'Fajr'],
  ['dhuhr', 'Dhuhr'],
  ['asr', 'Asr'],
  ['maghrib', 'Maghrib'],
  ['isha', 'Isha'],
]

export default function Settings() {
  const { user } = useAuth()
  const { settings, books, projects, loading } = useAppData()
  const today = new Date()
  const { doneMap } = useDailyLog(dateKey(today))

  const [prayer, setPrayer] = useState(DEFAULT_PRAYER_TIMES)
  const [juz, setJuz] = useState(1)
  const [page, setPage] = useState(1)
  const [bookTitle, setBookTitle] = useState('')
  const [projectName, setProjectName] = useState('')
  const [savedFlash, setSavedFlash] = useState(false)

  // Hydrate local form state from settings.
  useEffect(() => {
    if (settings) {
      setPrayer(settings.prayerTimes || DEFAULT_PRAYER_TIMES)
      setJuz(settings.quran?.currentJuz ?? 1)
      setPage(settings.quran?.currentPage ?? 1)
    }
  }, [settings])

  const todayNum = today.getDate()
  const todayIsBuffer = isBufferDay(todayNum, settings.bufferOverrides)

  const flash = () => {
    setSavedFlash(true)
    setTimeout(() => setSavedFlash(false), 1500)
  }

  const savePrayerTimes = async () => {
    await saveSettings(user.uid, { prayerTimes: prayer })
    flash()
  }

  const saveQuran = async () => {
    await saveSettings(user.uid, {
      quran: { currentJuz: Number(juz), currentPage: Number(page) },
    })
    flash()
  }

  const toggleBufferToday = async () => {
    const next = { ...(settings.bufferOverrides || {}), [todayNum]: !todayIsBuffer }
    await saveSettings(user.uid, { bufferOverrides: next })
  }

  // --- Monthly summary ---
  const monthPrefix = format(today, 'yyyy-MM')
  const booksFinishedThisMonth = books.filter(
    (b) => b.status === 'finished' && (b.endDate || '').startsWith(monthPrefix)
  ).length
  const pagesMemorized = settings.quran?.currentPage ?? 0

  // Prayer completion % for today (share of prayer blocks marked done).
  const todayBlocks = buildSchedule({
    isBuffer: todayIsBuffer,
    prayerTimes: settings.prayerTimes,
    doneMap,
  })
  const prayerBlocks = todayBlocks.filter((b) => b.category === 'prayer')
  const prayerPct = completionPercent(prayerBlocks)

  if (loading) return <div className="p-6 text-sm text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Settings</h1>
        {savedFlash && <span className="text-xs font-medium text-teal-600">Saved ✓</span>}
      </div>

      {/* Monthly summary card */}
      <Card title="This month">
        <div className="grid grid-cols-3 gap-3 text-center">
          <Stat label="Pages memorized" value={pagesMemorized} />
          <Stat label="Books finished" value={booksFinishedThisMonth} />
          <Stat label="Prayers today" value={`${prayerPct}%`} />
        </div>
      </Card>

      {/* Prayer times */}
      <Card title="Prayer times" subtitle="Defaults for Coimbatore, Tamil Nadu">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PRAYERS.map(([key, label]) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-medium text-gray-500">{label}</label>
              <input
                type="time"
                value={prayer[key] || ''}
                onChange={(e) => setPrayer((p) => ({ ...p, [key]: e.target.value }))}
                className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-sm outline-none focus:border-teal-400"
              />
            </div>
          ))}
        </div>
        <button
          onClick={savePrayerTimes}
          className="mt-3 rounded-lg bg-teal-500 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600"
        >
          Save prayer times
        </button>
      </Card>

      {/* Buffer day toggle */}
      <Card title="Buffer day" subtitle="No new Quran page — extended revision">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Is today (day {todayNum}) a buffer day?
          </span>
          <button
            onClick={toggleBufferToday}
            className={`relative h-6 w-11 rounded-full transition ${
              todayIsBuffer ? 'bg-pink-500' : 'bg-gray-300'
            }`}
            aria-pressed={todayIsBuffer}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                todayIsBuffer ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-400">
          Pre-set buffer days: 7, 14, 15, 21, 22, 28, 29, 30. Toggle overrides the default for today.
        </p>
      </Card>

      {/* Quran progress */}
      <Card title="Quran progress" subtitle="1 page/day • 22 pages/juz • 30 juz total">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">Current Juz</label>
            <input
              type="number"
              min={1}
              max={30}
              value={juz}
              onChange={(e) => setJuz(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-teal-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">Current Page</label>
            <input
              type="number"
              min={1}
              value={page}
              onChange={(e) => setPage(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-teal-400"
            />
          </div>
        </div>
        <button
          onClick={saveQuran}
          className="mt-3 rounded-lg bg-teal-500 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600"
        >
          Save Quran progress
        </button>
      </Card>

      {/* Books */}
      <Card title="Books" subtitle="1 book per 2 weeks">
        <div className="mb-3 flex gap-2">
          <input
            value={bookTitle}
            onChange={(e) => setBookTitle(e.target.value)}
            placeholder="Add a book title…"
            className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-teal-400"
          />
          <button
            onClick={async () => {
              if (!bookTitle.trim()) return
              await addBook(user.uid, bookTitle.trim())
              setBookTitle('')
            }}
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
          >
            Add
          </button>
        </div>
        <ul className="space-y-2">
          {books.length === 0 && <li className="text-xs text-gray-400">No books yet.</li>}
          {books.map((b) => (
            <li key={b.id} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
              <div className="min-w-0">
                <p className={`truncate text-sm ${b.status === 'finished' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {b.title}
                </p>
                <p className="text-[11px] text-gray-400">
                  {b.status === 'finished' ? `Finished ${b.endDate || ''}` : `Started ${b.startDate || ''}`}
                </p>
              </div>
              <div className="flex flex-none items-center gap-2">
                <button
                  onClick={() =>
                    updateBook(user.uid, b.id, {
                      status: b.status === 'finished' ? 'started' : 'finished',
                      endDate: b.status === 'finished' ? null : new Date().toISOString().slice(0, 10),
                    })
                  }
                  className={`rounded-md px-2 py-1 text-xs font-medium ${
                    b.status === 'finished'
                      ? 'bg-gray-100 text-gray-500'
                      : 'bg-red-50 text-red-500 hover:bg-red-100'
                  }`}
                >
                  {b.status === 'finished' ? 'Reopen' : 'Mark finished'}
                </button>
                <button
                  onClick={() => deleteBook(user.uid, b.id)}
                  className="text-gray-300 hover:text-red-400"
                  aria-label="Delete book"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* Projects */}
      <Card title="Freelance projects">
        <div className="mb-3 flex gap-2">
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Add a project…"
            className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-teal-400"
          />
          <button
            onClick={async () => {
              if (!projectName.trim()) return
              await addProject(user.uid, projectName.trim())
              setProjectName('')
            }}
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
          >
            Add
          </button>
        </div>
        <ul className="space-y-2">
          {projects.length === 0 && <li className="text-xs text-gray-400">No projects yet.</li>}
          {projects.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
              <span className={`text-sm ${p.active ? 'text-gray-700' : 'text-gray-400'}`}>
                {p.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateProject(user.uid, p.id, { active: !p.active })}
                  className={`rounded-md px-2 py-1 text-xs font-medium ${
                    p.active ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {p.active ? 'Active' : 'Inactive'}
                </button>
                <button
                  onClick={() => deleteProject(user.uid, p.id)}
                  className="text-gray-300 hover:text-red-400"
                  aria-label="Delete project"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <div className="h-6" />
    </div>
  )
}

function Card({ title, subtitle, children }) {
  return (
    <section className="mb-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-gray-50 py-3">
      <div className="text-xl font-semibold text-gray-800">{value}</div>
      <div className="text-[11px] text-gray-400">{label}</div>
    </div>
  )
}
