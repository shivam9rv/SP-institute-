import { Link, Outlet } from 'react-router-dom'
import { Logo } from '../components/Logo'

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
  return (
    <div className="min-h-screen bg-[var(--color-grey)]">
      <header className="border-b border-white bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo compact />
          <Link to="/" className="text-sm">
            Public site
          </Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <nav aria-label="Student" className="bg-white p-4">
          <p className="mb-3 text-xs tracking-[0.16em] uppercase text-[var(--color-blue)]">Student portal</p>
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
