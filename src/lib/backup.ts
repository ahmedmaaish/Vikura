import type { Company, Category, Transaction, Workspace } from '../types/models'

export interface BackupFile {
  app: 'vikura'
  version: 1
  exportedAt: number
  workspace: { id: string; name: string } | null
  companies: Company[]
  categories: Category[]
  transactions: Transaction[]
}

export function buildBackup(data: {
  workspace: Workspace | null
  companies: Company[]
  categories: Category[]
  transactions: Transaction[]
}): BackupFile {
  return {
    app: 'vikura',
    version: 1,
    exportedAt: Date.now(),
    workspace: data.workspace ? { id: data.workspace.id, name: data.workspace.name } : null,
    companies: data.companies,
    categories: data.categories,
    transactions: data.transactions.filter((t) => !t.deleted),
  }
}

export function backupFilename(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `vikura-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`
}

export function downloadJson(filename: string, obj: unknown) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
