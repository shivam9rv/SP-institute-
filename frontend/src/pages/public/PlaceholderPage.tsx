import { Link } from 'react-router-dom'

export function PlaceholderPage({ title, body }: { title: string; body: string }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs tracking-[0.18em] uppercase text-[var(--color-gold)]">Placeholder</p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl">{title}</h1>
      <p className="mt-4 text-[var(--color-blue)]">{body}</p>
      <p className="mt-8">
        <Link to="/">Return home</Link>
      </p>
    </section>
  )
}
