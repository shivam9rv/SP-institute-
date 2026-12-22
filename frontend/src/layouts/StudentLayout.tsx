import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import { ChatBot } from '../components/ChatBot'
import { Logo } from '../components/Logo'
import { useAuth } from '../lib/auth'

const links = [
  ['Dashboard', '/student'],
  ['Profile', '/student/profile'],
  ['Attendance', '/student/attendance'],
  ['Academics', '/student/academics'],
  ['Assignments', '/student/assignments'],
  ['Examinations', '/student/examinations'],
  ['Fees', '/student/fees'],
  ['Library', '/student/library'],
  ['Notifications', '/student/notifications'],
  ['Support', '/student/support'],
  ['Documents', '/student/documents'],
]

export function StudentLayout() {
  const { user, logout } = useAuth()
  if (!user || !user.roles.includes('student')) {
    return <Navigate to="/student/login" replace />
  }

  return (
    <div className="min-h-screen bg-[var(--color-grey)]">
      <header className="border-b border-[var(--color-gold-soft)] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo compact />
          <div className="flex items-center gap-4 text-sm">
            <span>{user.full_name}</span>
            <Link to="/">Public site</Link>
            <button type="button" onClick={logout}>Sign out</button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
        <nav aria-label="Student" className="bg-white p-4 shadow-[var(--shadow-soft)]">
          <p className="mb-3 text-xs tracking-[0.16em] uppercase text-[var(--color-blue)]">Student portal</p>
          <ul className="space-y-1 text-sm">
            {links.map(([label, href]) => (
              <li key={href}>
                <NavLink
                  to={href}
                  end={href === '/student'}
                  className={({ isActive }) => `block px-2 py-1.5 ${isActive ? 'nav-active' : 'hover:bg-[var(--color-grey)]'}`}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main className="bg-white p-6 shadow-[var(--shadow-soft)]">
          <Outlet />
        </main>
      </div>
      <ChatBot />
    </div>
  )
}
