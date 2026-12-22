import { useMutation, useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  fetchContact,
  fetchCourse,
  fetchCourses,
  fetchEvent,
  fetchEvents,
  fetchNews,
  fetchNewsItem,
  fetchPage,
  fetchProgrammes,
  searchSite,
  sendContact,
} from '../../api/public'
import { DemoBadge } from '../../components/DemoBadge'

export function CmsPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const page = useQuery({ queryKey: ['page', slug], queryFn: () => fetchPage(slug) })
  if (page.isLoading) return <p className="mx-auto max-w-3xl px-4 py-16">Loading…</p>
  const title = page.data?.title || fallbackTitle
  const body = page.data?.sections[0]?.body || 'This page is an editable placeholder.'
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      {page.data?.is_placeholder && <p className="text-xs tracking-[0.18em] uppercase text-[var(--color-gold)]">Placeholder</p>}
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl">{title}</h1>
      <p className="mt-4 text-[var(--color-blue)]">{body}</p>
    </section>
  )
}

export function ProgrammesPage() {
  const [params, setParams] = useSearchParams()
  const level = params.get('level') || ''
  const q = params.get('q') || ''
  const query = `?${new URLSearchParams({ ...(level ? { level } : {}), ...(q ? { q } : {}) }).toString()}`
  const programmes = useQuery({ queryKey: ['programmes', level, q], queryFn: () => fetchProgrammes(query === '?' ? '' : query) })
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Programmes</h1>
      <form
        className="mt-6 flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          setParams({ level: String(form.get('level') || ''), q: String(form.get('q') || '') })
        }}
      >
        <input name="q" defaultValue={q} placeholder="Search programmes" className="border px-3 py-2" />
        <select name="level" defaultValue={level} className="border px-3 py-2">
          <option value="">All levels</option>
          <option value="ug">Undergraduate</option>
          <option value="pg">Postgraduate</option>
          <option value="diploma">Diploma</option>
          <option value="doctoral">Doctoral</option>
        </select>
        <button className="bg-[var(--color-navy)] px-4 py-2 text-white">Filter</button>
      </form>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {(programmes.data ?? []).map((item) => (
          <Link key={String(item.slug)} to={`/academics/programmes/${item.slug}`} className="border border-[var(--color-grey)] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">{String(item.name)}</h2>
            <p className="mt-2 text-sm text-[var(--color-blue)]">{String(item.department)} · {String(item.study_mode)}</p>
            <DemoBadge show={Boolean(item.is_demo)} />
          </Link>
        ))}
      </div>
    </section>
  )
}

export function CoursesPage() {
  const courses = useQuery({ queryKey: ['courses'], queryFn: () => fetchCourses() })
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Courses</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {(courses.data ?? []).map((item) => (
          <Link key={String(item.slug)} to={`/academics/courses/${item.slug}`} className="border p-5">
            <h2 className="text-xl">{String(item.name)}</h2>
            <DemoBadge show={Boolean(item.is_demo)} />
          </Link>
        ))}
      </div>
    </section>
  )
}

export function CourseDetailPage() {
  const { slug = '' } = useParams()
  const course = useQuery({ queryKey: ['course', slug], queryFn: () => fetchCourse(slug) })
  if (!course.data) return <p className="px-4 py-16">Loading course…</p>
  const modules = (course.data.modules as Array<{ title: string }>) || []
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{String(course.data.name)}</h1>
      <DemoBadge show={Boolean(course.data.is_demo)} />
      <p className="mt-4 text-[var(--color-blue)]">{String(course.data.overview || '')}</p>
      <ul className="mt-6 list-disc pl-5">
        {modules.map((module) => (
          <li key={module.title}>{module.title}</li>
        ))}
      </ul>
    </section>
  )
}

export function NewsPage() {
  const news = useQuery({ queryKey: ['news'], queryFn: fetchNews })
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">News</h1>
      <ul className="mt-8 space-y-4">
        {(news.data ?? []).map((item) => (
          <li key={item.slug}>
            <Link to={`/news/${item.slug}`} className="text-xl">{item.title}</Link>
            <DemoBadge show={item.is_demo} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function NewsDetailPage() {
  const { slug = '' } = useParams()
  const item = useQuery({ queryKey: ['news', slug], queryFn: () => fetchNewsItem(slug) })
  if (!item.data) return <p className="px-4 py-16">Loading…</p>
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{item.data.title}</h1>
      <DemoBadge show={item.data.is_demo} />
      <p className="mt-4">{item.data.body}</p>
    </section>
  )
}

export function EventsPage() {
  const events = useQuery({ queryKey: ['events'], queryFn: fetchEvents })
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Events</h1>
      <ul className="mt-8 space-y-4">
        {(events.data ?? []).map((item) => (
          <li key={item.slug}>
            <Link to={`/events/${item.slug}`} className="text-xl">{item.title}</Link>
            <DemoBadge show={item.is_demo} />
            <p className="text-sm text-[var(--color-blue)]">{item.venue}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function EventDetailPage() {
  const { slug = '' } = useParams()
  const item = useQuery({ queryKey: ['event', slug], queryFn: () => fetchEvent(slug) })
  if (!item.data) return <p className="px-4 py-16">Loading…</p>
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{item.data.title}</h1>
      <DemoBadge show={item.data.is_demo} />
      <p className="mt-4">{item.data.body}</p>
    </section>
  )
}

export function ContactPage() {
  const contact = useQuery({ queryKey: ['contact'], queryFn: fetchContact })
  const mutation = useMutation({ mutationFn: sendContact })
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    mutation.mutate({
      kind: 'general',
      full_name: String(form.get('full_name')),
      email: String(form.get('email')),
      message: String(form.get('message')),
    })
  }
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl">Contact</h1>
        <p className="mt-4">{contact.data?.address}</p>
        <p>{contact.data?.phone}</p>
        <p>{contact.data?.email}</p>
      </div>
      <form className="space-y-3" onSubmit={onSubmit}>
        <input name="full_name" required placeholder="Full name" className="w-full border px-3 py-2" />
        <input name="email" type="email" required placeholder="Email" className="w-full border px-3 py-2" />
        <textarea name="message" required placeholder="Message" className="w-full border px-3 py-2" rows={5} />
        <button className="bg-[var(--color-navy)] px-4 py-2 text-white">Send enquiry</button>
        {mutation.isSuccess && <p>Thank you. Your enquiry was received.</p>}
      </form>
    </section>
  )
}

export function SearchPage() {
  const [q, setQ] = useState('')
  const results = useQuery({ queryKey: ['search', q], queryFn: () => searchSite(q), enabled: q.length >= 2 })
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Search</h1>
      <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search courses, news, events" className="mt-6 w-full border px-3 py-2" />
      {results.data && (
        <div className="mt-6 space-y-4">
          {Object.entries(results.data).map(([group, items]) => (
            <div key={group}>
              <h2 className="capitalize">{group}</h2>
              <ul>
                {items.map((item) => (
                  <li key={item.slug}>{item.name || item.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
