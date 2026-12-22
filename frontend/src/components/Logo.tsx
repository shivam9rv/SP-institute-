import { Link } from 'react-router-dom'

export function Logo({ compact = false, inverted = false }: { compact?: boolean; inverted?: boolean }) {
  const title = inverted ? 'text-white' : 'text-[var(--color-navy)]'
  const caption = inverted ? 'text-white/70' : 'text-[var(--color-blue)]'
  return (
    <Link to="/" className="flex items-center gap-3 no-underline">
      <img src="/logo.svg" alt="" className="h-12 w-12" />
      <span className="leading-tight">
        <span className={`block font-[family-name:var(--font-display)] text-lg tracking-tight ${title}`}>
          SP Institute of Technology
        </span>
        {!compact && (
          <span className={`block text-[11px] tracking-[0.2em] uppercase ${caption}`}>Knowledge · Innovation · Tomorrow</span>
        )}
      </span>
    </Link>
  )
}
