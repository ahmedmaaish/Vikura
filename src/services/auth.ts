import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
} from 'firebase/auth'
import { auth } from '../lib/firebase'
import { isFirebaseConfigured } from '../lib/firebaseConfig'

const NOT_CONFIGURED =
  'The app backend is not connected yet. (Firebase config still needs to be added.)'

/** Turn Firebase error codes into plain, friendly messages. */
export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ''
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address looks invalid.'
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Try signing in instead.'
    case 'auth/weak-password':
      return 'Password is too weak — use at least 6 characters.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.'
    case 'auth/configuration-not-found':
    case 'auth/api-key-not-valid':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return NOT_CONFIGURED
    default:
      return (err as { message?: string })?.message ?? 'Something went wrong. Please try again.'
  }
}

function assertConfigured() {
  if (!isFirebaseConfigured) throw new Error(NOT_CONFIGURED)
}

export async function signUp(name: string, email: string, password: string) {
  assertConfigured()
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() })
  // Send a verification email. The owner can use the app immediately; an invited
  // second user must verify before they're allowed to join the shared workspace.
  try {
    await sendEmailVerification(cred.user)
  } catch {
    /* non-fatal */
  }
  return cred.user
}

export async function resendVerification() {
  if (auth.currentUser) await sendEmailVerification(auth.currentUser)
}

/** Refresh the current user so a just-verified email is reflected in the token. */
export async function reloadCurrentUser() {
  if (auth.currentUser) {
    await auth.currentUser.reload()
    await auth.currentUser.getIdToken(true)
  }
  return auth.currentUser
}

export async function signIn(email: string, password: string) {
  assertConfigured()
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
  return cred.user
}

export async function resetPassword(email: string) {
  assertConfigured()
  await sendPasswordResetEmail(auth, email.trim())
}

export async function logOut() {
  await signOut(auth)
}
