// Firestore data access helpers.
// Data model:
//   users/{uid}/settings/main          — prayer times, buffer overrides, quran progress
//   users/{uid}/dailyLogs/{YYYY-MM-DD}  — { blocks: { [blockId]: true }, isBuffer }
//   users/{uid}/books/{bookId}          — title, startDate, endDate, status
//   users/{uid}/projects/{projectId}    — name, active

import {
  doc,
  collection,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import { DEFAULT_PRAYER_TIMES } from './schedule'

// ---- Settings ----

export function settingsRef(uid) {
  return doc(db, 'users', uid, 'settings', 'main')
}

export const DEFAULT_SETTINGS = {
  prayerTimes: DEFAULT_PRAYER_TIMES,
  bufferOverrides: {}, // { [dayNumber]: boolean }
  quran: { currentJuz: 1, currentPage: 1 },
}

export async function ensureSettings(uid) {
  const ref = settingsRef(uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, DEFAULT_SETTINGS)
    return DEFAULT_SETTINGS
  }
  return { ...DEFAULT_SETTINGS, ...snap.data() }
}

export function subscribeSettings(uid, cb) {
  return onSnapshot(settingsRef(uid), (snap) => {
    cb(snap.exists() ? { ...DEFAULT_SETTINGS, ...snap.data() } : DEFAULT_SETTINGS)
  })
}

export async function saveSettings(uid, partial) {
  await setDoc(settingsRef(uid), partial, { merge: true })
}

// ---- Daily logs ----

export function dailyLogRef(uid, dateKey) {
  return doc(db, 'users', uid, 'dailyLogs', dateKey)
}

export function subscribeDailyLog(uid, dateKey, cb) {
  return onSnapshot(dailyLogRef(uid, dateKey), (snap) => {
    cb(snap.exists() ? snap.data() : { blocks: {} })
  })
}

// Toggle a single block done-state for a day.
export async function setBlockDone(uid, dateKey, blockId, done) {
  const ref = dailyLogRef(uid, dateKey)
  await setDoc(
    ref,
    { blocks: { [blockId]: done }, updatedAt: serverTimestamp() },
    { merge: true }
  )
}

// ---- Books ----

export function booksCollection(uid) {
  return collection(db, 'users', uid, 'books')
}

export function subscribeBooks(uid, cb) {
  return onSnapshot(booksCollection(uid), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export async function addBook(uid, title) {
  await addDoc(booksCollection(uid), {
    title,
    status: 'started', // 'started' | 'finished'
    startDate: new Date().toISOString().slice(0, 10),
    endDate: null,
    createdAt: serverTimestamp(),
  })
}

export async function updateBook(uid, bookId, partial) {
  await updateDoc(doc(db, 'users', uid, 'books', bookId), partial)
}

export async function deleteBook(uid, bookId) {
  await deleteDoc(doc(db, 'users', uid, 'books', bookId))
}

// ---- Projects ----

export function projectsCollection(uid) {
  return collection(db, 'users', uid, 'projects')
}

export function subscribeProjects(uid, cb) {
  return onSnapshot(projectsCollection(uid), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export async function addProject(uid, name) {
  await addDoc(projectsCollection(uid), {
    name,
    active: true,
    createdAt: serverTimestamp(),
  })
}

export async function updateProject(uid, projectId, partial) {
  await updateDoc(doc(db, 'users', uid, 'projects', projectId), partial)
}

export async function deleteProject(uid, projectId) {
  await deleteDoc(doc(db, 'users', uid, 'projects', projectId))
}
