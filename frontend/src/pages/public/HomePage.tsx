import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchHome } from '../../api/public'

function PlaceholderBlock({ title, body }: { title: string; body?: string | null }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="font-[family-name:var(--font-display)] text-3xl">{title}</h2>
      <p className="mt-4 max-w-3xl text-[var(--color-blue)]">{body || 'This section will be published from the CMS.'}</p>
    </section>
  )
}

export function HomePage() {
  const home = useQuery({ queryKey: ['public', 'home'], queryFn: fetchHome })

  if (home.isLoading) {
    return <p className="mx-auto max-w-6xl px-4 py-16">Loading institute home…</p>
  }
  if (home.isError || !home.data) {
    return <p className="mx-auto max-w-6xl px-4 py-16">The home page could not be loaded from the API.</p>
  }

  const data = home.data

  return (
    <>
      <section className="bg-[var(--color-navy)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <p className="text-sm tracking-[0.22em] uppercase text-[var(--color-gold)]">SP Institute of Technology</p>
          <h1 className="mt-4 max-w-4xl font-[family-name:var(--font-display)] text-4xl leading-tight md:text-6xl">
            {data.hero.headline}
          </h1>
          {data.hero.body && <p className="mt-6 max-w-2xl text-white/85">{data.hero.body}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {data.hero.buttons.map((button) => (
              <Link
                key={button.href}
                to={button.href}
                className="border border-[var(--color-gold)] px-4 py-2 text-sm text-white no-underline"
              >
                {button.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PlaceholderBlock title={data.introduction?.heading || 'Introduction'} body={data.introduction?.body} />
      <PlaceholderBlock title="Programmes" body="DEMO programme records will appear here after the catalogue is published." />
      <PlaceholderBlock title="Departments" body="Department listings will appear here after catalogue records are published." />
      <PlaceholderBlock title={data.why_choose?.heading || 'Why choose'} body={data.why_choose?.body} />
      <PlaceholderBlock title={data.research?.heading || 'Research'} body={data.research?.body} />
      <PlaceholderBlock title={data.campus_life?.heading || 'Campus life'} body={data.campus_life?.body} />
      <PlaceholderBlock title="News" body="Published news will appear here." />
      <PlaceholderBlock title="Events" body="Published events will appear here." />
      <PlaceholderBlock
        title={data.admission_announcement?.heading || 'Admissions'}
        body={data.admission_announcement?.body}
      />
      <PlaceholderBlock title="Testimonials" body="Testimonials will appear here when DEMO or official records are published." />
      <PlaceholderBlock title="Industry partnerships" body="Partnership records will appear here when published. No official partners are claimed." />
      <PlaceholderBlock title="Gallery" body="Campus photographs will appear here when media is published." />
      <section className="bg-[var(--color-grey)]">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Important links</h2>
          <ul className="mt-4 flex flex-wrap gap-4">
            {data.important_links.map((item) => (
              <li key={item.href}>
                <Link to={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
