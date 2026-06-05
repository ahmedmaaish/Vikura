import { useMemo } from 'react'
import { Chip } from './ui/Chip'
import { useDataStore } from '../stores/data'
import { useUiStore } from '../stores/ui'
import { activeCompanies } from '../lib/selectors'

export function CompanySwitcher() {
  const companies = useDataStore((s) => s.companies)
  const { companyId, setCompany } = useUiStore()
  const actives = useMemo(() => activeCompanies(companies), [companies])

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Chip active={companyId === 'all'} onClick={() => setCompany('all')} className="shrink-0">
        All companies
      </Chip>
      {actives.map((c) => (
        <Chip
          key={c.id}
          active={companyId === c.id}
          color={c.color}
          onClick={() => setCompany(c.id)}
          className="shrink-0"
        >
          {c.name}
        </Chip>
      ))}
    </div>
  )
}
