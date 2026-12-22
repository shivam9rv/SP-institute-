export function DemoBadge({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <span className="ml-2 inline-block border border-[var(--color-gold)] px-1.5 py-0.5 text-[10px] tracking-[0.16em] uppercase text-[var(--color-gold)]">
      DEMO
    </span>
  )
}
