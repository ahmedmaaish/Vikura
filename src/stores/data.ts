import { create } from 'zustand'
import { collection, doc, onSnapshot, query, orderBy } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../lib/firebase'
import { bootstrapWorkspace } from '../services/workspace'
import type { Workspace, Company, Category, Transaction, Settings } from '../types/models'

type Status = 'idle' | 'loading' | 'ready' | 'error'

interface DataState {
  status: Status
  error: string | null
  wsId: string | null
  workspace: Workspace | null
  companies: Company[]
  categories: Category[]
  transactions: Transaction[]
  settings: Settings | null
  _unsubs: Array<() => void>
  _loaded: { companies: boolean; transactions: boolean }
  start: (user: User) => Promise<void>
  stop: () => void
}

function withId<T>(d: { id: string; data: () => unknown }): T {
  return { id: d.id, ...(d.data() as object) } as T
}

export const useDataStore = create<DataState>((set, get) => ({
  status: 'idle',
  error: null,
  wsId: null,
  workspace: null,
  companies: [],
  categories: [],
  transactions: [],
  settings: null,
  _unsubs: [],
  _loaded: { companies: false, transactions: false },

  start: async (user) => {
    get().stop()
    set({ status: 'loading', error: null, _loaded: { companies: false, transactions: false } })

    let wsId: string
    try {
      wsId = await bootstrapWorkspace(user)
    } catch (e) {
      set({ status: 'error', error: (e as Error)?.message ?? 'Failed to load your workspace.' })
      return
    }
    set({ wsId })

    const markReady = () => {
      const l = get()._loaded
      if (l.companies && l.transactions && get().status !== 'ready') set({ status: 'ready' })
    }
    const onErr = (e: unknown) =>
      set({ status: 'error', error: (e as Error)?.message ?? 'Connection error.' })

    const wsRef = doc(db, 'workspaces', wsId)
    const unsubWs = onSnapshot(
      wsRef,
      (snap) => set({ workspace: snap.exists() ? withId<Workspace>(snap) : null }),
      onErr,
    )
    const unsubCompanies = onSnapshot(
      query(collection(wsRef, 'companies'), orderBy('order', 'asc')),
      (snap) => {
        set({ companies: snap.docs.map((d) => withId<Company>(d)) })
        get()._loaded.companies = true
        markReady()
      },
      onErr,
    )
    const unsubCategories = onSnapshot(
      collection(wsRef, 'categories'),
      (snap) => set({ categories: snap.docs.map((d) => withId<Category>(d)) }),
      onErr,
    )
    const unsubTx = onSnapshot(
      query(collection(wsRef, 'transactions'), orderBy('date', 'desc')),
      (snap) => {
        set({ transactions: snap.docs.map((d) => withId<Transaction>(d)) })
        get()._loaded.transactions = true
        markReady()
      },
      onErr,
    )
    const unsubSettings = onSnapshot(doc(collection(wsRef, 'meta'), 'settings'), (snap) =>
      set({ settings: snap.exists() ? (snap.data() as Settings) : {} }),
    )

    set({ _unsubs: [unsubWs, unsubCompanies, unsubCategories, unsubTx, unsubSettings] })
  },

  stop: () => {
    get()._unsubs.forEach((u) => u())
    set({
      status: 'idle',
      error: null,
      wsId: null,
      workspace: null,
      companies: [],
      categories: [],
      transactions: [],
      settings: null,
      _unsubs: [],
      _loaded: { companies: false, transactions: false },
    })
  },
}))
