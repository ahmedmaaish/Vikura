import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth'
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'
import { firebaseConfig } from './firebaseConfig'

// Reuse the existing app if it was already created. This keeps Vite HMR from
// throwing "duplicate-app" / "Firestore already initialized" during development.
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const auth = getAuth(app)
// Keep users signed in across reloads / app relaunches.
void setPersistence(auth, browserLocalPersistence)

// Persistent multi-tab cache: the app works offline and serves repeat reads from
// the local cache, which keeps us comfortably inside the Firestore free tier.
function makeDb() {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      // Optional model fields (note, detail, category…) may be undefined — skip
      // them rather than throwing.
      ignoreUndefinedProperties: true,
    })
  } catch {
    // Already initialized (HMR) — return the existing instance.
    return getFirestore(app)
  }
}

export const db = makeDb()
