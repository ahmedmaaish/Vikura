import { initializeApp } from 'firebase/app'
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'
import { firebaseConfig } from './firebaseConfig'

export const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
// Keep users signed in across reloads / app relaunches.
void setPersistence(auth, browserLocalPersistence)

// Persistent multi-tab cache: the app works offline and serves repeat reads from
// the local cache, which keeps us comfortably inside the Firestore free tier.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  // Optional model fields (note, detail, category…) may be undefined — skip them
  // rather than throwing.
  ignoreUndefinedProperties: true,
})
