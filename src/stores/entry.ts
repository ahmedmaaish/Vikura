import { create } from 'zustand'
import type { TxType, Transaction } from '../types/models'

interface EntryState {
  open: boolean
  type: TxType
  /** Set when editing an existing transaction; null when adding new. */
  editing: Transaction | null
  /** Preselect a company (e.g. when adding from a single-company view). */
  presetCompanyId?: string
  openNew: (type: TxType, presetCompanyId?: string) => void
  openEdit: (tx: Transaction) => void
  setType: (type: TxType) => void
  close: () => void
}

export const useEntryStore = create<EntryState>((set) => ({
  open: false,
  type: 'expense',
  editing: null,
  presetCompanyId: undefined,
  openNew: (type, presetCompanyId) => set({ open: true, type, editing: null, presetCompanyId }),
  openEdit: (tx) => set({ open: true, type: tx.type, editing: tx, presetCompanyId: undefined }),
  setType: (type) => set({ type }),
  close: () => set({ open: false, editing: null }),
}))
