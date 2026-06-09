import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { format } from 'date-fns'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

// Subscribes to all dailyLogs whose doc id (YYYY-MM-DD) falls within the given month.
// Returns a map: { 'YYYY-MM-DD': { blocks: {...} } }
export function useMonthLogs(monthDate = new Date()) {
  const { user } = useAuth()
  const [logs, setLogs] = useState({})

  useEffect(() => {
    if (!user) return
    const prefix = format(monthDate, 'yyyy-MM')
    const start = `${prefix}-01`
    const end = `${prefix}-32` // string upper bound covers all days in month

    // Query by document id range using __name__ ordering via where on documentId.
    // Firestore string range works since keys are zero-padded.
    const col = collection(db, 'users', user.uid, 'dailyLogs')
    const q = query(
      col,
      where('__name__', '>=', start),
      where('__name__', '<=', end)
    )
    const unsub = onSnapshot(q, (snap) => {
      const map = {}
      snap.forEach((d) => {
        map[d.id] = d.data()
      })
      setLogs(map)
    })
    return unsub
  }, [user, format(monthDate, 'yyyy-MM')])

  return logs
}
