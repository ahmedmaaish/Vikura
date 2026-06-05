import { useState } from 'react'
import { Check } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Field, Input, Label, Select } from './ui/Field'
import { Button } from './ui/Button'
import { CURRENCIES, COMPANY_COLORS } from '../lib/constants'
import { addCompany, updateCompany, deleteCompany, archiveCompany } from '../services/companies'
import { useDataStore } from '../stores/data'
import { toast } from '../stores/toast'
import { confirm } from '../stores/confirm'
import { cn } from '../lib/cn'
import type { Company } from '../types/models'

interface Props {
  open: boolean
  onClose: () => void
  company?: Company | null
}

export function CompanyEditor({ open, onClose, company }: Props) {
  const wsId = useDataStore((s) => s.wsId)!
  const companiesCount = useDataStore((s) => s.companies.length)
  const [name, setName] = useState(company?.name ?? '')
  const [currency, setCurrency] = useState(company?.currency ?? 'MVR')
  const [color, setColor] = useState(company?.color ?? COMPANY_COLORS[companiesCount % COMPANY_COLORS.length])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function save() {
    if (!name.trim()) return setErr('Enter a company name.')
    setBusy(true)
    try {
      if (company) await updateCompany(wsId, company.id, { name: name.trim(), currency, color })
      else await addCompany(wsId, { name: name.trim(), currency, color, order: companiesCount })
      toast.success(company ? 'Company updated.' : 'Company added.')
      onClose()
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  async function onArchive() {
    if (!company) return
    await archiveCompany(wsId, company.id, !company.archived)
    toast.success(company.archived ? 'Company restored.' : 'Company archived.')
    onClose()
  }

  async function onDelete() {
    if (!company) return
    const ok = await confirm({
      title: `Delete ${company.name}?`,
      message:
        'This removes the company. Existing entries keep their data but lose the company label. Consider archiving instead.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    await deleteCompany(wsId, company.id)
    toast.success('Company deleted.')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      header={<h3 className="text-base font-semibold text-text">{company ? 'Edit company' : 'New company'}</h3>}
      size="sm"
    >
      <div className="space-y-4 p-5">
        <Field label="Name" error={err}>
          <Input value={name} onChange={(e) => { setName(e.target.value); setErr('') }} placeholder="Company name" autoFocus />
        </Field>
        <Field label="Currency" hint="Entries for this company default to this currency.">
          <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <div>
          <Label>Colour</Label>
          <div className="flex flex-wrap gap-2">
            {COMPANY_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn('grid size-9 place-items-center rounded-full transition', color === c && 'ring-2 ring-offset-2 ring-offset-surface')}
                style={{ backgroundColor: c, ...(color === c ? { boxShadow: `0 0 0 2px ${c}` } : {}) }}
                aria-label={`Colour ${c}`}
              >
                {color === c && <Check size={16} className="text-white" />}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-line px-5 py-3.5">
        {company && (
          <>
            <Button variant="ghost" onClick={onArchive}>
              {company.archived ? 'Restore' : 'Archive'}
            </Button>
            <button onClick={onDelete} className="text-sm font-medium text-expense hover:underline">
              Delete
            </button>
          </>
        )}
        <div className="flex-1" />
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={save} loading={busy}>
          Save
        </Button>
      </div>
    </Modal>
  )
}
