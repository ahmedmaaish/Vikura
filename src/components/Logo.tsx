import { cn } from '../lib/cn'

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vkLogoGrad" x1="64" y1="64" x2="448" y2="448" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5B7CF0" />
          <stop offset="1" stopColor="#2BA4A0" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#vkLogoGrad)" />
      <path
        d="M158 176 L256 366 L368 150"
        stroke="#FFFFFF"
        strokeWidth="48"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="368" cy="150" r="30" fill="#FFFFFF" />
    </svg>
  )
}

export function Logo({ size = 30, withText = true, className }: { size?: number; withText?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark size={size} />
      {withText && <span className="text-xl font-semibold tracking-tight text-text">Vikura</span>}
    </div>
  )
}
