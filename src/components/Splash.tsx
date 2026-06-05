import { LogoMark } from './Logo'
import { Spinner } from './ui/Card'

export function Splash({ label }: { label?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="flex flex-col items-center gap-5">
        <LogoMark size={56} className="animate-pulse" />
        <Spinner className="text-brand" />
        {label && <p className="text-sm text-muted">{label}</p>}
      </div>
    </div>
  )
}
