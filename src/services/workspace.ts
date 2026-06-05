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
  arrayUnion,
} from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../lib/firebase'
import { DEFAULT_COMPANIES, DEFAULT_CATEGORIES } from '../lib/constants'

const wsCol = collection(db, 'workspaces')
const mapRef = (uid: string) => doc(db, 'userWorkspaces', uid)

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
      const wsId = invited.docs[0].id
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
  const wsRef = doc(wsCol)
  const now = Date.now()

  // 1) Create the workspace doc FIRST and commit it. The security rules for the
  //    subcollections below check membership via get() on this doc, which only
  //    sees committed state — so it must exist before we seed.
  await setDoc(wsRef, {
    name: 'Vikura',
    ownerUid: user.uid,
    members: { [user.uid]: 'owner' },
    memberEmails: email ? [email] : [],
    memberInfo: { [user.uid]: { email, name: user.displayName ?? '' } },
    createdAt: now,
  })

  // 2) Seed companies, categories, settings and the user→workspace map.
  const batch = writeBatch(db)
  DEFAULT_COMPANIES.forEach((c, i) => {
    batch.set(doc(collection(wsRef, 'companies')), { ...c, order: i, createdAt: now })
  })
  DEFAULT_CATEGORIES.forEach((c) => {
    batch.set(doc(collection(wsRef, 'categories')), { ...c })
  })
  batch.set(doc(collection(wsRef, 'meta'), 'settings'), { createdAt: now })
  batch.set(mapRef(user.uid), { workspaceId: wsRef.id, joinedAt: now })
  await batch.commit()

  return wsRef.id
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
  await joinWorkspace(wsId, user)
}

export async function renameWorkspace(wsId: string, name: string) {
  await updateDoc(doc(wsCol, wsId), { name: name.trim() })
}
