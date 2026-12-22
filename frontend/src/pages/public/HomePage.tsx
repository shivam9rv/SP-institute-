import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchHome } from '../../api/public'
import { DemoBadge } from '../../components/DemoBadge'

export function HomePage() {
  const home = useQuery({ queryKey: ['public', 'home'], queryFn: fetchHome })

  if (home.isLoading) return <p className="mx-auto max-w-6xl px-4 py-16">Loading institute home…</p>
  if (home.isError || !home.data) return <p className="mx-auto max-w-6xl px-4 py-16">The home page could not be loaded from the API.</p>

  const data = home.data

  return (
    <>
      <section className="spit-hero text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-24 md:grid-cols-[1.3fr_0.7fr]">
          <div>
            <p className="text-sm tracking-[0.24em] uppercase text-[var(--color-gold)]">SP Institute of Technology</p>
            <h1 className="mt-5 max-w-4xl font-[family-name:var(--font-display)] text-4xl leading-tight md:text-6xl">
              {data.hero.headline}
            </h1>
            {data.hero.body && <p className="mt-6 max-w-2xl text-lg text-white/85">{data.hero.body}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {data.hero.buttons.map((button, index) => (
                <Link
                  key={button.href}
                  to={button.href}
                  className={index === 1 ? 'btn-gold px-5 py-2.5 text-sm' : 'border border-[var(--color-gold)] px-5 py-2.5 text-sm text-white'}
                >
                  {button.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="hidden justify-self-end md:block">
            <img src="/logo.svg" alt="SP Institute of Technology crest" className="h-48 w-48 drop-shadow-xl" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-xs tracking-[0.2em] uppercase text-[var(--color-gold)]">Introduction</p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl">{data.introduction?.heading}</h2>
        <p className="mt-4 max-w-3xl text-[var(--color-blue)]">{data.introduction?.body}</p>
      </section>

      <section className="bg-[var(--color-grey)]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Programmes</h2>
            <Link to="/academics/programmes" className="text-sm text-[var(--color-blue)]">View all</Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {data.programmes.map((item) => (
              <Link key={item.slug} to={`/academics/programmes/${item.slug}`} className="bg-white p-6 shadow-[var(--shadow-soft)]">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-gold)]">{item.level}</p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl">{item.name}</h3>
                <DemoBadge show={item.is_demo} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl">{data.why_choose?.heading}</h2>
          <p className="mt-4 text-[var(--color-blue)]">{data.why_choose?.body}</p>
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Departments</h2>
          <ul className="mt-4 space-y-2">
            {data.departments.map((item) => (
              <li key={item.slug}>
                {item.name} <DemoBadge show={item.is_demo} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[var(--color-navy)] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl">{data.research?.heading}</h2>
            <p className="mt-4 text-white/80">{data.research?.body}</p>
            <Link to="/research" className="mt-4 inline-block text-[var(--color-gold)]">Explore research</Link>
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl">{data.campus_life?.heading}</h2>
            <p className="mt-4 text-white/80">{data.campus_life?.body}</p>
            <Link to="/campus" className="mt-4 inline-block text-[var(--color-gold)]">Campus life</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl">News</h2>
          <ul className="mt-4 space-y-4">
            {data.news.map((item) => (
              <li key={item.slug}>
                <Link to={`/news/${item.slug}`} className="font-medium">{item.title}</Link>
                <DemoBadge show={item.is_demo} />
                <p className="text-sm text-[var(--color-blue)]">{item.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Events</h2>
          <ul className="mt-4 space-y-4">
            {data.events.map((item) => (
              <li key={item.slug}>
                <Link to={`/events/${item.slug}`} className="font-medium">{item.title}</Link>
                <DemoBadge show={item.is_demo} />
                <p className="text-sm text-[var(--color-blue)]">{new Date(item.starts_at).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[var(--color-grey)]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">{data.admission_announcement?.heading}</h2>
          <p className="mt-4 max-w-3xl text-[var(--color-blue)]">{data.admission_announcement?.body}</p>
          <Link to="/admissions/apply" className="btn-navy mt-6 inline-block px-5 py-2.5">Apply Now</Link>
        </div>
      </section>
    </>
  )
}
