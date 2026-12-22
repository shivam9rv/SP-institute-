import { useQuery } from '@tanstack/react-query'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { fetchHome, fetchNavigation } from '../api/public'
import { DemoBadge } from '../components/DemoBadge'
import { Logo } from '../components/Logo'

const fallbackNav = [
  { label: 'About', href: '/about' },
  { label: 'Academics', href: '/academics' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Research', href: '/research' },
  { label: 'Campus', href: '/campus' },
  { label: 'News', href: '/news' },
  { label: 'Events', href: '/events' },
  { label: 'Contact', href: '/contact' },
]

export function PublicLayout() {
  const home = useQuery({ queryKey: ['public', 'home'], queryFn: fetchHome })
  const nav = useQuery({ queryKey: ['public', 'navigation'], queryFn: fetchNavigation })
  const announcement = home.data?.announcements[0]
  const header = nav.data?.header?.length ? nav.data.header : fallbackNav

  return (
    <div className="flex min-h-screen flex-col bg-white text-[var(--color-navy)]">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      {announcement && (
        <div className="bg-[var(--color-navy)] px-4 py-2 text-center text-sm text-white">
          {announcement.href ? <Link to={announcement.href}>{announcement.title}</Link> : announcement.title}
          <DemoBadge show={announcement.is_demo} />
        </div>
      )}
      <header className="border-b border-[var(--color-grey)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Logo />
          <div className="flex items-center gap-4 text-sm">
            <Link to="/search">Search</Link>
            <Link to="/student">Student portal</Link>
            <Link to="/admissions/apply" className="border border-[var(--color-navy)] px-3 py-1.5">
              Apply Now
            </Link>
          </div>
        </div>
        <nav aria-label="Primary" className="border-t border-[var(--color-grey)]">
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-4 py-3 text-sm">
            {header.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) => (isActive ? 'text-[var(--color-gold)]' : 'hover:text-[var(--color-blue)]')}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="content" className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-16 bg-[var(--color-navy)] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl">SP Institute of Technology</p>
            <p className="mt-2 text-sm text-white/80">[Address placeholder]</p>
            <p className="text-sm text-white/80">[Phone placeholder]</p>
            <p className="text-sm text-white/80">[Email placeholder]</p>
          </div>
          <div>
            <p className="text-sm tracking-[0.16em] uppercase text-[var(--color-gold)]">Visit</p>
            <ul className="mt-3 space-y-2 text-sm">
              {(nav.data?.footer ?? []).map((item) => (
                <li key={item.href}>
                  <Link to={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm tracking-[0.16em] uppercase text-[var(--color-gold)]">Newsletter</p>
            <p className="mt-3 text-sm text-white/80">Newsletter signup will be available in a later phase.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
