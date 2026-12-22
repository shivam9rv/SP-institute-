import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Page not found</h1>
      <p className="mt-4">The page you requested is not available.</p>
      <p className="mt-6 flex gap-4">
        <Link to="/">Home</Link>
        <Link to="/search">Search</Link>
      </p>
    </section>
  )
}
