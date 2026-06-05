import { useState, type ReactNode } from 'react'
import {
  Plus,
  Pencil,
  Mail,
  Download,
  LogOut,
  Cloud,
  Building2,
  Users,
  Palette,
  Database,
  Copy,
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import { Segmented } from '../components/ui/Segmented'
import { CompanyEditor } from '../components/CompanyEditor'
import { useDataStore } from '../stores/data'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { logOut } from '../services/auth'
import { inviteMember, renameWorkspace, joinWorkspaceById } from '../services/workspace'
import { buildBackup, backupFilename, downloadJson } from '../lib/backup'
import { currencyOf } from '../lib/constants'
import { isDriveConfigured } from '../lib/firebaseConfig'
import { toast } from '../stores/toast'
import type { Company } from '../types/models'

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

export function Settings() {
  const { workspace, companies, categories, transactions, wsId } = useDataStore()
  const user = useAuthStore((s) => s.user)!
  const { theme, setTheme } = useUiStore()

  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)
  const [inviteEmail, setInviteEmail] = useState('')
  const [wsName, setWsName] = useState(workspace?.name ?? 'Vikura')
  const [joinId, setJoinId] = useState('')

  const isOwner = workspace?.ownerUid === user.uid
  const memberInfo = workspace?.memberInfo ?? {}
  const joinedEmails = new Set(Object.values(memberInfo).map((m) => m.email))
  const pending = (workspace?.memberEmails ?? []).filter((e) => !joinedEmails.has(e))

  async function onInvite() {
    if (!isEmail(inviteEmail)) return toast.error('Enter a valid email address.')
    try {
      await inviteMember(wsId!, inviteEmail)
      toast.success(`${inviteEmail.trim()} can now sign up and join.`)
      setInviteEmail('')
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Could not send invite.')
    }
  }

  async function onRename() {
    if (!wsName.trim() || wsName === workspace?.name) return
    await renameWorkspace(wsId!, wsName)
    toast.success('Workspace renamed.')
  }

  async function onJoinById() {
    if (!joinId.trim()) return
    try {
      await joinWorkspaceById(joinId.trim(), user)
      setJoinId('')
      toast.success('Joined workspace. Loading…')
      await useDataStore.getState().start(user)
    } catch (e) {
      toast.error((e as Error)?.message ?? 'Could not join that workspace.')
    }
  }

  function exportLocal() {
    downloadJson(backupFilename(), buildBackup({ workspace, companies, categories, transactions }))
    toast.success('Backup downloaded.')
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">Settings</h1>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance">
        <Row label="Theme" desc="Choose what’s easiest on your eyes.">
          <Segmented
            value={theme}
            onChange={(t) => setTheme(t)}
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
            ]}
            size="sm"
            className="w-44"
          />
        </Row>
      </Section>

      {/* Companies */}
      <Section
        icon={Building2}
        title="Companies"
        action={
          <Button size="sm" variant="secondary" onClick={() => { setEditing(null); setEditorOpen(true) }}>
            <Plus size={16} /> Add
          </Button>
        }
      >
        <div className="space-y-1">
          {companies.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-surface-2">
              <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text">
                  {c.name}
                  {c.archived && <span className="ml-2 text-xs text-faint">(archived)</span>}
                </p>
                <p className="text-xs text-faint">{currencyOf(c.currency).name}</p>
              </div>
              <button
                onClick={() => { setEditing(c); setEditorOpen(true) }}
                className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-text"
                aria-label={`Edit ${c.name}`}
              >
                <Pencil size={16} />
              </button>
            </div>
          ))}
        </div>
      </Section>

      {/* Members */}
      <Section icon={Users} title="Members & sharing">
        {isOwner && (
          <Row label="Workspace name">
            <div className="flex gap-2">
              <Input value={wsName} onChange={(e) => setWsName(e.target.value)} className="h-10" />
              <Button size="sm" variant="secondary" onClick={onRename}>
                Save
              </Button>
            </div>
          </Row>
        )}
        <div className="mt-2 space-y-1">
          {Object.entries(memberInfo).map(([uid, m]) => (
            <div key={uid} className="flex items-center gap-3 rounded-xl px-2 py-2">
              <div className="grid size-8 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
                {(m.name || m.email || '?').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-text">{m.name || m.email}</p>
                {m.name && <p className="truncate text-xs text-faint">{m.email}</p>}
              </div>
              <span className="text-xs font-medium text-faint">
                {workspace?.members[uid] === 'owner' ? 'Owner' : 'Member'}
              </span>
            </div>
          ))}
          {pending.map((e) => (
            <div key={e} className="flex items-center gap-3 rounded-xl px-2 py-2 text-muted">
              <div className="grid size-8 place-items-center rounded-full bg-surface-2">
                <Mail size={14} />
              </div>
              <p className="min-w-0 flex-1 truncate text-sm">{e}</p>
              <span className="text-xs font-medium text-warning">Invited</span>
            </div>
          ))}
        </div>
        {isOwner && (
          <Row label="Invite someone" desc="They sign up with this email and join automatically.">
            <div className="flex gap-2">
              <Input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@email.com"
                type="email"
                className="h-10"
              />
              <Button size="sm" onClick={onInvite}>
                Invite
              </Button>
            </div>
          </Row>
        )}
        <Row label="Join another workspace" desc="Paste a workspace ID you were invited to (you must be invited first).">
          <div className="flex gap-2">
            <Input
              value={joinId}
              onChange={(e) => setJoinId(e.target.value)}
              placeholder="Workspace ID"
              className="h-10"
            />
            <Button size="sm" variant="secondary" onClick={onJoinById}>
              Join
            </Button>
          </div>
        </Row>
      </Section>

      {/* Data & backup */}
      <Section icon={Database} title="Data & backup">
        <Row label="Google Drive backup" desc={isDriveConfigured ? 'Keep a copy in your own Drive.' : 'Add the Google OAuth client ID to enable.'}>
          <Button size="sm" variant="secondary" disabled={!isDriveConfigured}>
            <Cloud size={16} /> {isDriveConfigured ? 'Connect' : 'Not set up'}
          </Button>
        </Row>
        <Row label="Download a backup" desc="Save all data as a JSON file on this device.">
          <Button size="sm" variant="secondary" onClick={exportLocal}>
            <Download size={16} /> Download
          </Button>
        </Row>
        {wsId && (
          <Row label="Workspace ID" desc="For manually linking a second account.">
            <button
              onClick={() => { navigator.clipboard?.writeText(wsId); toast.success('Copied.') }}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs text-muted hover:text-text"
            >
              <Copy size={14} /> {wsId.slice(0, 10)}…
            </button>
          </Row>
        )}
      </Section>

      {/* Account */}
      <Section icon={Users} title="Account">
        <Row label={user.displayName || 'Signed in'} desc={user.email ?? ''}>
          <Button size="sm" variant="secondary" onClick={() => logOut()}>
            <LogOut size={16} /> Sign out
          </Button>
        </Row>
      </Section>

      <p className="pt-2 text-center text-xs text-faint">Vikura · v1</p>

      <CompanyEditor open={editorOpen} onClose={() => setEditorOpen(false)} company={editing} />
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  action,
  children,
}: {
  icon: typeof Building2
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={18} className="text-muted" />
          <h2 className="text-sm font-semibold text-text">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}

function Row({ label, desc, children }: { label: string; desc?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text">{label}</p>
        {desc && <p className="text-xs text-faint">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
