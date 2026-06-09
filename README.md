# MyTracker — Structured Life Planner

A full-stack React (Vite) + Firebase app for a structured daily/monthly life planner:
prayer, Quran memorization, Arabic study, freelance work, and reading — with real-time
done-tracking, a monthly calendar, and progress rings.

## Tech stack

- **React 18** + **Vite**
- **Firebase v10** (modular SDK) — **Auth** (email/password) + **Firestore**
- **Tailwind CSS**
- **react-router-dom v6**
- **date-fns**

---

## 1. Install

```bash
npm install
```

## 2. Create a Firebase project

1. Go to the [Firebase Console](https://console.firebase.google.com/) → **Add project**.
2. In the project, open **Build → Authentication → Get started**, then enable
   **Email/Password** under the *Sign-in method* tab.
3. Open **Build → Firestore Database → Create database** (start in *production mode*).
4. Open **Project Settings (gear icon) → General → Your apps → Web app (</>)** and
   register a web app. Copy the `firebaseConfig` values.

## 3. Configure environment variables

> ⚠️ This project uses **Vite**, so env vars must be prefixed with `VITE_`
> (not `REACT_APP_`). Vite only exposes `VITE_*` vars to the client via
> `import.meta.env`.

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## 4. Deploy Firestore security rules

The included [`firestore.rules`](./firestore.rules) restrict every user to their own
`users/{uid}` subtree. Paste them into **Firestore → Rules** in the console, or deploy
with the Firebase CLI:

```bash
npm i -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

## 5. Run

```bash
npm run dev
```

Open the printed URL (default http://localhost:5173), sign up, and you're in.

---

## Firestore data model

```
users/{uid}/settings/main          # { prayerTimes, bufferOverrides, quran:{currentJuz,currentPage} }
users/{uid}/dailyLogs/{YYYY-MM-DD}  # { blocks: { "<blockId>": true }, updatedAt }
users/{uid}/books/{bookId}          # { title, startDate, endDate, status }
users/{uid}/projects/{projectId}    # { name, active }
```

Block done-state is keyed by a stable `blockId` (`"<start>-<category>"`) so it survives
template changes. Toggling a checkbox writes to Firestore in real time via `setDoc(...,{merge:true})`,
and all views subscribe with `onSnapshot` so they stay live.

## Schedule logic

Defined in [`src/lib/schedule.js`](./src/lib/schedule.js):

- **Regular day** — 4:00 AM–10:00 PM with prayer, Quran (new page), Arabic, two deep-work
  blocks, reading, and rest.
- **Buffer day** — no new Quran page (extended revision instead), no Arabic, longer work
  window. Pre-set on days **7, 14, 15, 21, 22, 28, 29, 30**; any day can be toggled
  manually in Settings (stored in `bufferOverrides`).
- Color coding: 🟢 prayer (teal) · 🟣 Quran (purple) · 🟡 Arabic (amber) · 🔵 work (blue) ·
  🔴 reading (coral) · ⚫ rest (gray). Buffer days = pink, book-finish days = purple in the calendar.

## Project structure

```
src/
  main.jsx                # entry, providers, router
  App.jsx                 # routes + auth guard
  firebase.js             # Firebase init (Auth persistence + Firestore)
  index.css               # Tailwind + base styles
  context/AuthContext.jsx # auth provider (signup/login/logout/session)
  hooks/
    useClock.js           # live ticking clock
    useAppData.js         # settings + books + projects (real-time)
    useDailyLog.js        # one day's done-map + toggle
    useMonthLogs.js       # all daily logs in a month (for calendar %)
  lib/
    schedule.js           # block templates, buffer logic, colors, time helpers
    firestore.js          # all Firestore reads/writes
    dates.js              # date-fns helpers / date keys
  components/
    Layout.jsx            # sidebar (desktop) + bottom nav (mobile)
    ProgressRing.jsx      # SVG progress ring
    BlockCard.jsx         # a schedule block with done toggle
    DayDetail.jsx         # calendar day slide-over
  pages/
    Login.jsx             # email/password auth
    Dashboard.jsx         # clock, rings, quick-tap, today's schedule
    Schedule.jsx          # full day timeline
    Calendar.jsx          # 30-day grid with completion badges
    Settings.jsx          # prayer times, buffer, Quran, books, projects, summary
```

## Build for production

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to any static host (Firebase Hosting, Vercel, Netlify, …).
