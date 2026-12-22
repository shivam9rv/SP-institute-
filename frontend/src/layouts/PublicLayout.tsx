import { useQuery } from '@tanstack/react-query'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { fetchHome, fetchNavigation } from '../api/public'
import { ChatBot } from '../components/ChatBot'
import { DemoBadge } from '../components/DemoBadge'
import { Logo } from '../components/Logo'

const fallbackNav = [
  { label: 'About', href: '/about' },
  { label: 'Academics', href: '/academics' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Research', href: '/research' },
  { label: 'Campus', href: '/campus' },
  { label: 'Achievements', href: '/achievements' },
  { label: 'Placements', href: '/placements' },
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
    <div className="flex min-h-screen flex-col bg-white text-[var(--color-ink)]">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      {announcement && (
        <div className="bg-[var(--color-navy-deep)] px-4 py-2 text-center text-sm text-white">
          {announcement.href ? <Link to={announcement.href}>{announcement.title}</Link> : announcement.title}
          <DemoBadge show={announcement.is_demo} />
        </div>
      )}
      <header className="sticky top-0 z-20 border-b border-[var(--color-gold-soft)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Logo />
          <div className="flex items-center gap-4 text-sm">
            <Link to="/search" className="hover:text-[var(--color-gold)]">Search</Link>
            <Link to="/student/login" className="hover:text-[var(--color-gold)]">Student portal</Link>
            <Link to="/admissions/apply" className="btn-navy px-4 py-2">
              Apply Now
            </Link>
          </div>
        </div>
        <nav aria-label="Primary" className="border-t border-[var(--color-grey)]">
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-3 text-sm tracking-wide">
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
      <footer className="bg-[var(--color-navy-deep)] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <Logo inverted />
            <p className="mt-4 text-sm text-white/75">[Address placeholder]</p>
            <p className="text-sm text-white/75">[Phone placeholder]</p>
            <p className="text-sm text-white/75">[Email placeholder]</p>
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
            <p className="text-sm tracking-[0.16em] uppercase text-[var(--color-gold)]">Institute</p>
            <p className="mt-3 text-sm text-white/75">
              Official history, leadership, accreditation, and fees will be published by the institute. Sample records are labelled DEMO.
            </p>
          </div>
        </div>
      </footer>
      <ChatBot />
    </div>
  )
}
