import { create } from 'zustand'
import { collection, doc, onSnapshot, query, orderBy } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../lib/firebase'
import { bootstrapWorkspace } from '../services/workspace'
import type { Workspace, Company, Category, Transaction, Settings } from '../types/models'

type Status = 'idle' | 'loading' | 'ready' | 'error' | 'needs-verification'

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
  /** Monotonic generation; bumped on every stop() so stale async starts can bail. */
  _runId: number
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
  _runId: 0,

  start: async (user) => {
    get().stop() // tears down any prior listeners and bumps _runId
    const runId = get()._runId
    const isCurrent = () => get()._runId === runId
    set({ status: 'loading', error: null })

    let wsId: string
    try {
      wsId = await bootstrapWorkspace(user)
    } catch (e) {
      if (!isCurrent()) return
      if ((e as { code?: string })?.code === 'verify-email') {
        set({ status: 'needs-verification' })
      } else {
        set({ status: 'error', error: (e as Error)?.message ?? 'Failed to load your workspace.' })
      }
      return
    }
    if (!isCurrent()) return
    set({ wsId })

    const loaded = { companies: false, transactions: false }
    const markReady = () => {
      if (isCurrent() && loaded.companies && loaded.transactions && get().status !== 'ready') {
        set({ status: 'ready' })
      }
    }
    const onErr = (e: unknown) => {
      if (!isCurrent()) return
      set({ status: 'error', error: (e as Error)?.message ?? 'Connection error.' })
    }

    const wsRef = doc(db, 'workspaces', wsId)
    const unsubs = [
      onSnapshot(
        wsRef,
        (snap) => isCurrent() && set({ workspace: snap.exists() ? withId<Workspace>(snap) : null }),
        onErr,
      ),
      onSnapshot(
        query(collection(wsRef, 'companies'), orderBy('order', 'asc')),
        (snap) => {
          if (!isCurrent()) return
          set({ companies: snap.docs.map((d) => withId<Company>(d)) })
          loaded.companies = true
          markReady()
        },
        onErr,
      ),
      onSnapshot(
        collection(wsRef, 'categories'),
        (snap) => isCurrent() && set({ categories: snap.docs.map((d) => withId<Category>(d)) }),
        onErr,
      ),
      onSnapshot(
        query(collection(wsRef, 'transactions'), orderBy('date', 'desc')),
        (snap) => {
          if (!isCurrent()) return
          set({ transactions: snap.docs.map((d) => withId<Transaction>(d)) })
          loaded.transactions = true
          markReady()
        },
        onErr,
      ),
      onSnapshot(
        doc(collection(wsRef, 'meta'), 'settings'),
        (snap) => isCurrent() && set({ settings: snap.exists() ? (snap.data() as Settings) : {} }),
        onErr,
      ),
    ]

    // If a newer start()/stop() superseded us during listener creation, undo.
    if (!isCurrent()) {
      unsubs.forEach((u) => u())
      return
    }
    set({ _unsubs: unsubs })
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
      _runId: get()._runId + 1,
    })
  },
}))
