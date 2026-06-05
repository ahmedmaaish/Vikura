import { useEntryStore } from '../stores/entry'
import { EntryModal } from './EntryModal'

/** Mounts the entry modal fresh each time it opens so the form initialises cleanly. */
export function EntryModalHost() {
  const open = useEntryStore((s) => s.open)
  return open ? <EntryModal /> : null
}
