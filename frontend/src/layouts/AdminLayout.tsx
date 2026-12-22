import { Link, Navigate, Outlet } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { useAuth } from '../lib/auth'

const links = [
  ['Dashboard', '/admin'],
  ['Students', '/admin/students'],
  ['Admissions', '/admin/admissions'],
  ['CMS', '/admin/cms'],
  ['Settings', '/admin/settings'],
]

export function AdminLayout() {
  const { user } = useAuth()
  if (!user || user.roles.includes('student') && user.roles.length === 1) {
    return <Navigate to="/admin/login" replace />
  }
  return (
    <div className="min-h-screen bg-[var(--color-grey)]">
      <header className="bg-[var(--color-navy)] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo compact inverted />
          <Link to="/" className="text-sm text-white">
            Public site
          </Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <nav aria-label="Admin" className="bg-white p-4">
          <p className="mb-3 text-xs tracking-[0.16em] uppercase text-[var(--color-blue)]">Admin portal</p>
          <ul className="space-y-2 text-sm">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link to={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="bg-white p-6">
          <Outlet />
        </section>
      </div>
    </div>
  )
}
