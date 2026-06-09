import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  ensureSettings,
  subscribeSettings,
  subscribeBooks,
  subscribeProjects,
} from '../lib/firestore'
import { DEFAULT_SETTINGS } from '../lib/firestore'

// Centralized real-time app data: settings, books, projects.
export function useAppData() {
  const { user } = useAuth()
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [books, setBooks] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let unsubs = []
    let cancelled = false

    ;(async () => {
      // Make sure a settings doc exists for first-time users.
      await ensureSettings(user.uid)
      if (cancelled) return

      unsubs.push(subscribeSettings(user.uid, setSettings))
      unsubs.push(subscribeBooks(user.uid, setBooks))
      unsubs.push(subscribeProjects(user.uid, setProjects))
      setLoading(false)
    })()

    return () => {
      cancelled = true
      unsubs.forEach((u) => u && u())
    }
  }, [user])

  return { settings, books, projects, loading }
}
