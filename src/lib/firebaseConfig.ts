// PUBLIC Firebase web config — safe to commit. Security is enforced by Firebase
// Auth + Firestore security rules, NOT by hiding these values (they ship in every
// web app's JS bundle by design).
//
// Fill these in from: Firebase console → Project settings (gear) → Your apps →
// Web app → "SDK setup and configuration" → Config.
export const firebaseConfig = {
  apiKey: 'REPLACE_ME',
  authDomain: 'vikura-e6138.firebaseapp.com',
  projectId: 'vikura-e6138',
  storageBucket: 'vikura-e6138.appspot.com',
  messagingSenderId: 'REPLACE_ME',
  appId: 'REPLACE_ME',
}

// Google OAuth Web client ID used only for the optional Google Drive backup
// (public by design). From: Google Cloud console → APIs & Services → Credentials.
export const googleClientId = 'REPLACE_ME'

export const isFirebaseConfigured = !firebaseConfig.apiKey.includes('REPLACE_ME')
export const isDriveConfigured = !googleClientId.includes('REPLACE_ME')
