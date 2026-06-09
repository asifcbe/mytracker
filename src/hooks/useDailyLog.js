import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { subscribeDailyLog, setBlockDone } from '../lib/firestore'

// Real-time subscription to one day's log doc.
export function useDailyLog(dateKey) {
  const { user } = useAuth()
  const [log, setLog] = useState({ blocks: {} })

  useEffect(() => {
    if (!user || !dateKey) return
    const unsub = subscribeDailyLog(user.uid, dateKey, setLog)
    return unsub
  }, [user, dateKey])

  // Toggle persists to Firestore immediately (optimistic via snapshot echo).
  const toggle = (blockId, done) => {
    if (!user) return
    return setBlockDone(user.uid, dateKey, blockId, done)
  }

  return { doneMap: log.blocks || {}, toggle }
}
