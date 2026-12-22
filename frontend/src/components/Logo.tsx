import { Link } from 'react-router-dom'

export function Logo({ compact = false, inverted = false }: { compact?: boolean; inverted?: boolean }) {
  const title = inverted ? 'text-white' : 'text-[var(--color-navy)]'
  const mark = inverted ? 'text-white' : 'text-[var(--color-navy)]'
  const caption = inverted ? 'text-white/70' : 'text-[var(--color-blue)]'
  return (
    <Link to="/" className="flex items-center gap-3 no-underline">
      <span
        aria-hidden="true"
        className={`grid h-10 w-10 place-items-center border border-[var(--color-gold)] text-sm tracking-widest ${mark}`}
      >
        SP
      </span>
      <span className="leading-tight">
        <span className={`block font-[family-name:var(--font-display)] text-lg ${title}`}>
          SP Institute of Technology
        </span>
        {!compact && (
          <span className={`block text-xs tracking-[0.18em] uppercase ${caption}`}>
            Logo placeholder
          </span>
        )}
      </span>
    </Link>
  )
}
