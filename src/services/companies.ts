import { collection, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Company } from '../types/models'

const col = (wsId: string) => collection(db, 'workspaces', wsId, 'companies')

export async function addCompany(
  wsId: string,
  data: Pick<Company, 'name' | 'currency' | 'color'> & { order?: number },
) {
  const ref = await addDoc(col(wsId), { ...data, createdAt: Date.now() })
  return ref.id
}

export async function updateCompany(wsId: string, id: string, patch: Partial<Company>) {
  await updateDoc(doc(col(wsId), id), patch)
}

export async function archiveCompany(wsId: string, id: string, archived: boolean) {
  await updateDoc(doc(col(wsId), id), { archived })
}

export async function deleteCompany(wsId: string, id: string) {
  await deleteDoc(doc(col(wsId), id))
}
