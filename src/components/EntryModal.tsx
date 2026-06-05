import { useMemo, useState } from 'react'
import { deleteField } from 'firebase/firestore'
import { Trash2, Plus, RotateCcw } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Segmented } from './ui/Segmented'
import { Field, Input, Textarea, Label } from './ui/Field'
import { Button } from './ui/Button'
import { Chip } from './ui/Chip'
import { useEntryStore } from '../stores/entry'
import { useDataStore } from '../stores/data'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { activeCompanies, companyById } from '../lib/selectors'
import { CURRENCIES, currencyOf } from '../lib/constants'
import { groupAmountInput, parseAmount } from '../lib/format'
import { toLocalInputValue, fromLocalInputValue } from '../lib/dates'
import {
  addTransaction,
  updateTransaction,
  updateTransfer,
  softDeleteTransaction,
  restoreTransaction,
  type TxInput,
} from '../services/transactions'
import { toast } from '../stores/toast'
import { confirm } from '../stores/confirm'
import type { TxType } from '../types/models'

// Remembered between opens within a session for faster repeat entry.
let lastCompanyId: string | undefined

export function EntryModal() {
  const store = useEntryStore()
  const editing = store.editing
  const companies = useDataStore((s) => s.companies)
  const categories = useDataStore((s) => s.categories)
  const transactions = useDataStore((s) => s.transactions)
  const wsId = useDataStore((s) => s.wsId)!
  const user = useAuthStore((s) => s.user)!
  const dashCompany = useUiStore((s) => s.companyId)

  const actives = useMemo(() => activeCompanies(companies), [companies])

  // ---- initial state (component mounts fresh on open) ----
  const initialCompanyId =
    editing?.companyId ||
    store.presetCompanyId ||
    (dashCompany !== 'all' ? dashCompany : undefined) ||
    lastCompanyId ||
    actives[0]?.id ||
    ''
  const initialCurrency =
    editing?.currency || companyById(companies, initialCompanyId)?.currency || 'MVR'

  const [type, setType] = useState<TxType>(store.type)
  const [companyId, setCompanyId] = useState(initialCompanyId)
  const [currency, setCurrency] = useState(initialCurrency)
  const [amountStr, setAmountStr] = useState(
    editing ? groupAmountInput(String(editing.amount)) : '',
  )
  const [category, setCategory] = useState(editing?.category ?? '')
  const [customCat, setCustomCat] = useState(false)
  const [note, setNote] = useState(editing?.note ?? '')
  const [detail, setDetail] = useState(editing?.detail ?? '')
  const [showDetail, setShowDetail] = useState(!!editing?.detail)
  const [date, setDate] = useState<number>(editing?.date ?? Date.now())
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<{ amount?: string; company?: string }>({})

  const isTransfer = type === 'transfer'
  const accent = type === 'income' ? 'var(--income)' : type === 'expense' ? 'var(--expense)' : 'var(--brand)'

  const catOptions = useMemo(
    () =>
      categories
        .filter((c) => isTransfer || c.type === type || c.type === 'both')
        .map((c) => c.name),
    [categories, type, isTransfer],
  )

  function changeType(t: TxType) {
    setType(t)
    store.setType(t)
    // Clear a list-picked category if it no longer fits the new type. A custom
    // (free-typed) category is type-agnostic, so leave it alone.
    if (!customCat && category && !categories.some((c) => c.name === category && (c.type === t || c.type === 'both'))) {
      setCategory('')
    }
  }

  function pickCompany(id: string) {
    setCompanyId(id)
    const cur = companyById(companies, id)?.currency
    if (cur) setCurrency(cur)
    setErr((e) => ({ ...e, company: undefined }))
  }

  function validate(): boolean {
    const e: typeof err = {}
    const amt = parseAmount(amountStr)
    if (!amt || amt <= 0 || Number.isNaN(amt)) e.amount = 'Enter an amount greater than zero.'
    if (!companyId) e.company = 'Choose a company.'
    setErr(e)
    return Object.keys(e).length === 0
  }

  async function save(addAnother = false) {
    if (!validate()) return
    setBusy(true)
    const amount = parseAmount(amountStr)
    try {
      if (editing && editing.type === 'transfer') {
        // Keep both legs of the transfer mirrored on the shared fields.
        const ids = editing.transferGroupId
          ? transactions.filter((t) => t.transferGroupId === editing.transferGroupId).map((t) => t.id)
          : [editing.id]
        await updateTransfer(wsId, ids.length ? ids : [editing.id], {
          amount,
          currency,
          date,
          note: note.trim() || deleteField(),
          detail: detail.trim() || deleteField(),
        })
        toast.success('Transfer updated.')
        store.close()
      } else if (editing) {
        // deleteField() removes a cleared optional field (ignoreUndefinedProperties
        // would otherwise skip it, leaving the old value behind).
        await updateTransaction(wsId, editing.id, {
          type,
          companyId,
          amount,
          currency,
          date,
          category: category || deleteField(),
          note: note.trim() || deleteField(),
          detail: detail.trim() || deleteField(),
        })
        toast.success('Entry updated.')
        store.close()
      } else {
        const payload: TxInput = {
          type,
          companyId,
          amount,
          currency,
          category: category || undefined,
          note: note.trim() || undefined,
          detail: detail.trim() || undefined,
          date,
        }
        await addTransaction(wsId, user, payload)
        lastCompanyId = companyId
        if (addAnother) {
          toast.success('Saved. Add another.')
          setAmountStr('')
          setNote('')
          setDetail('')
          setShowDetail(false)
          setCategory('')
          setCustomCat(false)
          setDate(Date.now())
          setErr({})
        } else {
          toast.success(type === 'income' ? 'Income added.' : 'Expense added.')
          store.close()
        }
      }
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Could not save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function onDelete() {
    if (!editing) return
    const ok = await confirm({
      title: 'Delete this entry?',
      message: 'You can undo this right after.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    const id = editing.id
    await softDeleteTransaction(wsId, id)
    store.close()
    toast.success('Entry deleted.', { label: 'Undo', onClick: () => restoreTransaction(wsId, id) })
  }

  const cur = currencyOf(currency)

  const header =
    isTransfer ? (
      <h3 className="text-base font-semibold text-text">Edit transfer</h3>
    ) : (
      <Segmented
        value={type === 'income' ? 'income' : 'expense'}
        onChange={(v) => changeType(v)}
        options={[
          { value: 'expense', label: 'Expense', activeColor: 'var(--expense)' },
          { value: 'income', label: 'Income', activeColor: 'var(--income)' },
        ]}
      />
    )

  return (
    <Modal open onClose={store.close} header={header} size="md" dismissable={!busy}>
      <div className="space-y-5 p-5">
        {/* Amount */}
        <div>
          <Label htmlFor="amount">Amount</Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 grid w-12 place-items-center text-lg font-semibold"
                style={{ color: accent }}
              >
                {cur.symbol}
              </span>
              <input
                id="amount"
                inputMode="decimal"
                autoFocus={!editing}
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(groupAmountInput(e.target.value))
                  setErr((er) => ({ ...er, amount: undefined }))
                }}
                placeholder="0.00"
                className="tabular h-16 w-full rounded-xl border border-line bg-surface-2 pl-12 pr-4 text-3xl font-semibold text-text placeholder:text-faint focus:border-brand focus:bg-surface focus-ring"
              />
            </div>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-16 rounded-xl border border-line bg-surface-2 px-3 text-sm font-medium text-muted focus:border-brand focus-ring"
              aria-label="Currency"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          {err.amount && <p className="mt-1.5 text-sm text-expense">{err.amount}</p>}
        </div>

        {/* Company */}
        {!isTransfer && (
          <div>
            <Label>Company</Label>
            <div className="flex flex-wrap gap-2">
              {actives.map((c) => (
                <Chip key={c.id} active={c.id === companyId} color={c.color} onClick={() => pickCompany(c.id)}>
                  {c.name}
                </Chip>
              ))}
              {actives.length === 0 && (
                <p className="text-sm text-faint">Add a company in Settings first.</p>
              )}
            </div>
            {err.company && <p className="mt-1.5 text-sm text-expense">{err.company}</p>}
          </div>
        )}

        {/* Category */}
        {!isTransfer && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label>Category</Label>
              <button
                type="button"
                onClick={() => setCustomCat((v) => !v)}
                className="text-xs font-medium text-brand hover:underline"
              >
                {customCat ? 'Pick from list' : 'Custom'}
              </button>
            </div>
            {customCat ? (
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Type a category"
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {catOptions.map((name) => (
                  <Chip
                    key={name}
                    active={name === category}
                    onClick={() => setCategory(name === category ? '' : name)}
                  >
                    {name}
                  </Chip>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Note */}
        <Field label="Note">
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={type === 'income' ? 'e.g. Project payment from client' : 'e.g. Cement supplier transfer'}
          />
        </Field>

        {/* Detail (expandable) */}
        {showDetail ? (
          <Field label="Details">
            <Textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              rows={3}
              placeholder="Anything else worth recording…"
            />
          </Field>
        ) : (
          <button
            type="button"
            onClick={() => setShowDetail(true)}
            className="flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
          >
            <Plus size={15} /> Add details
          </button>
        )}

        {/* When */}
        <div>
          <Label htmlFor="when">When</Label>
          <div className="flex gap-2">
            <input
              id="when"
              type="datetime-local"
              value={toLocalInputValue(date)}
              max={toLocalInputValue(Date.now() + 5 * 60_000)}
              onChange={(e) => e.target.value && setDate(fromLocalInputValue(e.target.value))}
              className="h-12 flex-1 rounded-xl border border-line bg-surface-2 px-3.5 text-base text-text focus:border-brand focus:bg-surface focus-ring"
            />
            <Button type="button" variant="secondary" onClick={() => setDate(Date.now())} title="Set to now">
              <RotateCcw size={16} /> Now
            </Button>
          </div>
        </div>
      </div>

      {/* Sticky actions */}
      <div className="sticky bottom-0 flex items-center gap-2 border-t border-line bg-surface px-5 py-3.5 pb-safe">
        {editing && (
          <button
            onClick={onDelete}
            className="grid size-11 place-items-center rounded-xl text-expense hover:bg-expense-soft"
            aria-label="Delete entry"
          >
            <Trash2 size={18} />
          </button>
        )}
        {!editing && (
          <Button variant="secondary" onClick={() => save(true)} disabled={busy} className="hidden sm:inline-flex">
            Save & add another
          </Button>
        )}
        <div className="flex-1" />
        <Button
          onClick={() => save(false)}
          loading={busy}
          className="min-w-32"
          style={{ backgroundColor: accent, color: '#fff' }}
        >
          {editing ? 'Save changes' : type === 'income' ? 'Save income' : 'Save expense'}
        </Button>
      </div>
    </Modal>
  )
}
