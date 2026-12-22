import { Link } from 'react-router-dom'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3 no-underline">
      <span
        aria-hidden="true"
        className="grid h-10 w-10 place-items-center border border-[var(--color-gold)] text-sm tracking-widest text-[var(--color-navy)]"
      >
        SP
      </span>
      <span className="leading-tight">
        <span className="block font-[family-name:var(--font-display)] text-lg text-[var(--color-navy)]">
          SP Institute of Technology
        </span>
        {!compact && (
          <span className="block text-xs tracking-[0.18em] uppercase text-[var(--color-blue)]">
            Logo placeholder
          </span>
        )}
      </span>
    </Link>
  )
}
