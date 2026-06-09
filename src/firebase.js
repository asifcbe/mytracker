import { initializeApp } from 'firebase/app'
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Helpful guard during local dev if .env is missing.
if (!firebaseConfig.apiKey) {
  // eslint-disable-next-line no-console
  console.error(
    'Firebase config missing. Did you copy .env.example to .env and fill in VITE_FIREBASE_* values?'
  )
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
// Keep the user signed in across page reloads / browser restarts.
setPersistence(auth, browserLocalPersistence).catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to set auth persistence:', err)
})

export const db = getFirestore(app)
export default app

