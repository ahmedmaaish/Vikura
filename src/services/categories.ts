import { collection, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Category } from '../types/models'

const col = (wsId: string) => collection(db, 'workspaces', wsId, 'categories')

export async function addCategory(wsId: string, data: Omit<Category, 'id'>) {
  const ref = await addDoc(col(wsId), data)
  return ref.id
}

export async function updateCategory(wsId: string, id: string, patch: Partial<Category>) {
  await updateDoc(doc(col(wsId), id), patch)
}

export async function deleteCategory(wsId: string, id: string) {
  await deleteDoc(doc(col(wsId), id))
}
