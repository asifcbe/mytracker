import { useEffect, useState } from 'react'

// A live ticking clock. Re-renders every `intervalMs` (default 1s).
export function useClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

// Minutes since midnight for "current time" comparisons.
export function nowMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes()
}
