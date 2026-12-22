import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchHome } from '../../api/public'
import { DemoBadge } from '../../components/DemoBadge'

const gallery = [
  { src: '/images/classroom.jpg', alt: 'Illustrative classroom study' },
  { src: '/images/laboratory.jpg', alt: 'Illustrative engineering laboratory' },
  { src: '/images/library.jpg', alt: 'Illustrative library interior' },
  { src: '/images/research.jpg', alt: 'Illustrative research workshop' },
  { src: '/images/campus-life.jpg', alt: 'Illustrative campus walk' },
]

const achievements = [
  { title: 'DEMO project showcase', body: 'Student teams presented a campus navigation prototype and a sensor kit.' },
  { title: 'DEMO design review', body: 'A sample review week covered laboratory practice and public presentations.' },
  { title: 'DEMO campus milestone', body: 'The student portal, news listing, and document desk are available as DEMO services.' },
]

const placements = [
  { label: 'DEMO cohort', value: '120' },
  { label: 'DEMO offers', value: '96' },
  { label: 'DEMO organisations', value: '18' },
]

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
            {data.hero.body && <p className="mt-6 max-w-2xl text-lg text-white/90">{data.hero.body}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {data.hero.buttons.map((button, index) => (
                <Link
                  key={button.href}
                  to={button.href}
                  className={index === 1 ? 'btn-gold px-5 py-2.5 text-sm' : 'border border-[var(--color-gold)] bg-[var(--color-navy)]/40 px-5 py-2.5 text-sm text-white'}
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

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--color-gold)]">Introduction</p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl">{data.introduction?.heading}</h2>
          <p className="mt-4 text-[var(--color-blue)]">{data.introduction?.body}</p>
        </div>
        <img src="/images/classroom.jpg" alt="Illustrative students studying together" className="h-72 w-full object-cover shadow-[var(--shadow-soft)]" />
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
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {['Teaching studios', 'Practice laboratories', 'Library study', 'Student portal'].map((item) => (
              <div key={item} className="border-l-4 border-[var(--color-gold)] bg-[var(--color-grey)] px-4 py-3 text-sm">{item}</div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Departments</h2>
          <ul className="mt-4 space-y-2">
            {data.departments.map((item) => (
              <li key={item.slug} className="border border-[var(--color-gold-soft)] px-4 py-3">
                {item.name} <DemoBadge show={item.is_demo} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[var(--color-navy)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[var(--color-gold)]">Sample records</p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl">Achievements</h2>
            </div>
            <Link to="/achievements" className="text-[var(--color-gold)]">View DEMO achievements</Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {achievements.map((item) => (
              <article key={item.title} className="border border-white/15 bg-white/5 p-5">
                <h3 className="font-[family-name:var(--font-display)] text-xl">{item.title}</h3>
                <p className="mt-3 text-sm text-white/80">{item.body}</p>
                <DemoBadge show />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-gold)]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[var(--color-navy)]">Sample records</p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--color-navy)]">Placements</h2>
            </div>
            <Link to="/placements" className="text-sm text-[var(--color-navy)]">View DEMO placement notes</Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {placements.map((item) => (
              <div key={item.label} className="bg-white px-5 py-6 text-center shadow-[var(--shadow-soft)]">
                <p className="font-[family-name:var(--font-display)] text-4xl text-[var(--color-navy)]">{item.value}</p>
                <p className="mt-2 text-sm text-[var(--color-blue)]">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-[var(--color-navy)]">These figures are labelled DEMO samples. They are not official placement statistics.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-2">
        <article>
          <img src="/images/research.jpg" alt="Illustrative research workshop" className="h-56 w-full object-cover" />
          <h2 className="mt-5 font-[family-name:var(--font-display)] text-3xl">{data.research?.heading}</h2>
          <p className="mt-4 text-[var(--color-blue)]">{data.research?.body}</p>
          <Link to="/research" className="mt-4 inline-block text-[var(--color-gold)]">Explore research</Link>
        </article>
        <article>
          <img src="/images/campus-life.jpg" alt="Illustrative campus life" className="h-56 w-full object-cover" />
          <h2 className="mt-5 font-[family-name:var(--font-display)] text-3xl">{data.campus_life?.heading}</h2>
          <p className="mt-4 text-[var(--color-blue)]">{data.campus_life?.body}</p>
          <Link to="/campus" className="mt-4 inline-block text-[var(--color-gold)]">Campus life</Link>
        </article>
      </section>

      <section className="bg-[var(--color-grey)]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Campus gallery</h2>
          <p className="mt-2 text-sm text-[var(--color-blue)]">Illustrative photographs for the DEMO website. They are not official campus records.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {gallery.map((item) => (
              <img key={item.src} src={item.src} alt={item.alt} className="h-40 w-full object-cover" />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl">News</h2>
          <ul className="mt-4 space-y-4">
            {data.news.map((item) => (
              <li key={item.slug} className="border-b border-[var(--color-gold-soft)] pb-4">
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
              <li key={item.slug} className="border-b border-[var(--color-gold-soft)] pb-4">
                <Link to={`/events/${item.slug}`} className="font-medium">{item.title}</Link>
                <DemoBadge show={item.is_demo} />
                <p className="text-sm text-[var(--color-blue)]">{new Date(item.starts_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[var(--color-navy)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">{data.admission_announcement?.heading}</h2>
          <p className="mt-4 max-w-3xl text-white/80">{data.admission_announcement?.body}</p>
          <Link to="/admissions/apply" className="btn-gold mt-6 inline-block px-5 py-2.5">Apply Now</Link>
        </div>
      </section>
    </>
  )
}
