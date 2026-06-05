import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  query,
  where,
  writeBatch,
  runTransaction,
  arrayUnion,
} from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../lib/firebase'
import { DEFAULT_COMPANIES, DEFAULT_CATEGORIES } from '../lib/constants'

const wsCol = collection(db, 'workspaces')
const mapRef = (uid: string) => doc(db, 'userWorkspaces', uid)

/** Thrown when an invited user must verify their email before joining. */
export class VerifyEmailRequired extends Error {
  code = 'verify-email' as const
  constructor() {
    super('Please verify your email to join this workspace.')
    this.name = 'VerifyEmailRequired'
  }
}

function memberPayload(user: User) {
  return {
    [`members.${user.uid}`]: 'member',
    [`memberInfo.${user.uid}`]: {
      email: (user.email ?? '').toLowerCase(),
      name: user.displayName ?? '',
    },
    memberEmails: arrayUnion((user.email ?? '').toLowerCase()),
  }
}

/**
 * Resolves the workspace this user belongs to, creating one (first user) or
 * joining an existing one they were invited to (second user). Returns the id.
 */
export async function bootstrapWorkspace(user: User): Promise<string> {
  const email = (user.email ?? '').toLowerCase()

  // 1) Already mapped to a workspace.
  const map = await getDoc(mapRef(user.uid))
  if (map.exists() && map.data().workspaceId) {
    return map.data().workspaceId as string
  }

  // 2) Invited (email present in some workspace's allow-list).
  if (email) {
    const invited = await getDocs(query(wsCol, where('memberEmails', 'array-contains', email)))
    if (!invited.empty) {
      // Joining the shared workspace requires a verified email.
      if (!user.emailVerified) throw new VerifyEmailRequired()
      // Deterministic pick if the email was invited to more than one workspace.
      const wsId = invited.docs
        .map((d) => ({ id: d.id, createdAt: (d.data().createdAt as number) ?? 0 }))
        .sort((a, b) => a.createdAt - b.createdAt)[0].id
      await joinWorkspace(wsId, user)
      return wsId
    }
  }

  // 3) Brand-new workspace, seeded with defaults.
  return createWorkspace(user)
}

async function joinWorkspace(wsId: string, user: User) {
  await updateDoc(doc(wsCol, wsId), memberPayload(user))
  await setDoc(mapRef(user.uid), { workspaceId: wsId, joinedAt: Date.now() })
}

async function createWorkspace(user: User): Promise<string> {
  const email = (user.email ?? '').toLowerCase()
  const now = Date.now()
  const wsRef = doc(wsCol)

  // 1) Atomically claim a workspace for this user. If a concurrent run already
  //    created/mapped one (duplicate auth events, multi-tab), reuse it instead of
  //    creating a second orphan. The transaction creates the workspace doc + the
  //    user→workspace map together so exactly one wins.
  const result = await runTransaction(db, async (tx) => {
    const existing = await tx.get(mapRef(user.uid))
    if (existing.exists() && existing.data().workspaceId) {
      return { id: existing.data().workspaceId as string, isNew: false }
    }
    tx.set(wsRef, {
      name: 'Vikura',
      ownerUid: user.uid,
      members: { [user.uid]: 'owner' },
      memberEmails: email ? [email] : [],
      memberInfo: { [user.uid]: { email, name: user.displayName ?? '' } },
      createdAt: now,
    })
    tx.set(mapRef(user.uid), { workspaceId: wsRef.id, joinedAt: now })
    return { id: wsRef.id, isNew: true }
  })

  // 2) Seed companies/categories/settings AFTER the ws doc is committed, so the
  //    membership rule's get() can see it. Only the run that created it seeds.
  if (result.isNew) {
    const seedRef = doc(wsCol, result.id)
    const batch = writeBatch(db)
    DEFAULT_COMPANIES.forEach((c, i) => {
      batch.set(doc(collection(seedRef, 'companies')), { ...c, order: i, createdAt: now })
    })
    DEFAULT_CATEGORIES.forEach((c) => {
      batch.set(doc(collection(seedRef, 'categories')), { ...c })
    })
    batch.set(doc(collection(seedRef, 'meta'), 'settings'), { createdAt: now })
    await batch.commit()
  }

  return result.id
}

/** Owner action: pre-authorise another email to join this workspace. */
export async function inviteMember(wsId: string, email: string) {
  await updateDoc(doc(wsCol, wsId), {
    memberEmails: arrayUnion(email.trim().toLowerCase()),
  })
}

/** Escape hatch: join a workspace by its id (e.g. after accidentally creating one). */
export async function joinWorkspaceById(wsId: string, user: User) {
  const snap = await getDoc(doc(wsCol, wsId))
  if (!snap.exists()) throw new Error('No workspace found with that ID.')
  if (!user.emailVerified) throw new VerifyEmailRequired()
  await joinWorkspace(wsId, user)
}

export async function renameWorkspace(wsId: string, name: string) {
  await updateDoc(doc(wsCol, wsId), { name: name.trim() })
}
