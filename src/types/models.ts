// Core domain models. Dates are stored as epoch milliseconds (numbers) so they
// are trivial to compute with on the client and to (de)serialise for backups.

export type TxType = 'income' | 'expense' | 'transfer'

export interface Company {
  id: string
  name: string
  currency: string // ISO code, e.g. 'MVR'
  color: string // hex accent
  archived?: boolean
  order?: number
  createdAt: number
}

export type CategoryScope = 'income' | 'expense' | 'both'

export interface Category {
  id: string
  name: string
  type: CategoryScope
  color?: string
}

export interface Attachment {
  driveFileId: string
  name: string
  mimeType?: string
  webViewLink?: string
}

export interface Transaction {
  id: string
  type: TxType
  companyId: string
  amount: number
  currency: string
  category?: string
  note?: string
  detail?: string
  /** Transaction date (user-editable), epoch ms. */
  date: number
  createdAt: number
  updatedAt?: number
  createdBy?: string
  createdByName?: string
  deleted?: boolean
  // Transfer linkage (the two legs share transferGroupId). The "out" leg sits on
  // the source company, the "in" leg on the destination company.
  counterpartyCompanyId?: string
  transferGroupId?: string
  transferDirection?: 'out' | 'in'
  attachments?: Attachment[]
}

export type MemberRole = 'owner' | 'member'

export interface MemberInfo {
  email: string
  name?: string
}

export interface Workspace {
  id: string
  name: string
  ownerUid: string
  members: Record<string, MemberRole>
  memberEmails: string[]
  memberInfo?: Record<string, MemberInfo>
  createdAt: number
}

export interface Settings {
  lastBackupAt?: number
  autoBackup?: boolean
  driveFolderId?: string
  defaultCompanyId?: string
}
