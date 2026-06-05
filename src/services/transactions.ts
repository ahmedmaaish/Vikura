import { collection, doc, addDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../lib/firebase'
import type { TxType, Attachment } from '../types/models'

const col = (wsId: string) => collection(db, 'workspaces', wsId, 'transactions')

export interface TxInput {
  type: TxType
  companyId: string
  amount: number
  currency: string
  category?: string
  note?: string
  detail?: string
  date: number
  attachments?: Attachment[]
}

function authorFields(user: User) {
  return { createdBy: user.uid, createdByName: user.displayName || user.email || '' }
}

export async function addTransaction(wsId: string, user: User, input: TxInput) {
  const now = Date.now()
  const ref = await addDoc(col(wsId), {
    ...input,
    deleted: false,
    createdAt: now,
    updatedAt: now,
    ...authorFields(user),
  })
  return ref.id
}

// Accepts FieldValue (e.g. deleteField()) for cleared optional fields.
export async function updateTransaction(
  wsId: string,
  id: string,
  patch: Record<string, unknown>,
) {
  await updateDoc(doc(col(wsId), id), { ...patch, updatedAt: Date.now() })
}

/** Updates every leg of a transfer together so amount/currency/date stay mirrored. */
export async function updateTransfer(wsId: string, ids: string[], patch: Record<string, unknown>) {
  const now = Date.now()
  const batch = writeBatch(db)
  ids.forEach((id) => batch.update(doc(col(wsId), id), { ...patch, updatedAt: now }))
  await batch.commit()
}

/** Soft delete keeps the record for undo + audit. */
export async function softDeleteTransaction(wsId: string, id: string) {
  await updateDoc(doc(col(wsId), id), { deleted: true, updatedAt: Date.now() })
}

export async function restoreTransaction(wsId: string, id: string) {
  await updateDoc(doc(col(wsId), id), { deleted: false, updatedAt: Date.now() })
}

export async function hardDeleteTransaction(wsId: string, id: string) {
  await deleteDoc(doc(col(wsId), id))
}

export interface TransferInput {
  fromCompanyId: string
  toCompanyId: string
  amount: number
  currency: string
  note?: string
  detail?: string
  date: number
}

/** Records an inter-company transfer as two linked legs (out + in). */
export async function addTransfer(wsId: string, user: User, t: TransferInput) {
  const now = Date.now()
  const groupId = doc(col(wsId)).id
  const base = {
    type: 'transfer' as const,
    amount: t.amount,
    currency: t.currency,
    note: t.note,
    detail: t.detail,
    date: t.date,
    transferGroupId: groupId,
    deleted: false,
    createdAt: now,
    updatedAt: now,
    ...authorFields(user),
  }
  const batch = writeBatch(db)
  batch.set(doc(col(wsId)), {
    ...base,
    companyId: t.fromCompanyId,
    counterpartyCompanyId: t.toCompanyId,
    transferDirection: 'out',
  })
  batch.set(doc(col(wsId)), {
    ...base,
    companyId: t.toCompanyId,
    counterpartyCompanyId: t.fromCompanyId,
    transferDirection: 'in',
  })
  await batch.commit()
  return groupId
}
