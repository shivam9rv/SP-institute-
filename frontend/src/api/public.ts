import { apiGet, apiSend } from './client'

export type HeroButton = { label: string; href: string }

export type HomePayload = {
  hero: { headline: string; body?: string | null; buttons: HeroButton[] }
  introduction?: { heading?: string | null; body?: string | null } | null
  programmes: { slug: string; name: string; level: string; is_demo: boolean }[]
  departments: { slug: string; name: string; is_demo: boolean }[]
  why_choose?: { heading?: string | null; body?: string | null } | null
  research?: { heading?: string | null; body?: string | null } | null
  campus_life?: { heading?: string | null; body?: string | null } | null
  news: { slug: string; title: string; excerpt?: string | null; is_demo: boolean }[]
  events: { slug: string; title: string; starts_at: string; is_demo: boolean }[]
  admission_announcement?: { heading?: string | null; body?: string | null } | null
  important_links: { label: string; href: string }[]
  announcements: { id: string; title: string; href?: string | null; is_demo: boolean }[]
}

export type NavigationPayload = {
  header: { label: string; href: string }[]
  footer: { label: string; href: string }[]
  important_links: { label: string; href: string }[]
}

export const fetchHome = () => apiGet<HomePayload>('/api/v1/public/home')
export const fetchNavigation = () => apiGet<NavigationPayload>('/api/v1/public/navigation')
export const fetchPage = (slug: string) =>
  apiGet<{ title: string; is_placeholder: boolean; sections: { key?: string; heading?: string | null; body?: string | null }[] }>(
    `/api/v1/public/pages/${slug}`,
  )
export const fetchProgrammes = (query = '') => apiGet<Array<Record<string, string | boolean | number>>>(`/api/v1/public/programmes${query}`)
export const fetchProgramme = (slug: string) =>
  apiGet<{
    slug: string
    name: string
    overview?: string | null
    level: string
    duration_months: number
    study_mode: string
    eligibility_summary?: string | null
    department: string
    is_demo: boolean
  }>(`/api/v1/public/programmes/${slug}`)
export const fetchCourses = (query = '') => apiGet<Array<Record<string, string | boolean | number | null>>>(`/api/v1/public/courses${query}`)
export const fetchCourse = (slug: string) => apiGet<Record<string, unknown>>(`/api/v1/public/courses/${slug}`)
export const fetchNews = () => apiGet<Array<{ slug: string; title: string; excerpt?: string; is_demo: boolean }>>('/api/v1/public/news')
export const fetchNewsItem = (slug: string) => apiGet<{ title: string; body: string; is_demo: boolean }>(`/api/v1/public/news/${slug}`)
export const fetchEvents = () =>
  apiGet<Array<{ slug: string; title: string; summary?: string; starts_at: string; venue?: string; is_demo: boolean }>>('/api/v1/public/events')
export const fetchEvent = (slug: string) => apiGet<{ title: string; body?: string; venue?: string; starts_at: string; is_demo: boolean }>(`/api/v1/public/events/${slug}`)
export const fetchContact = () => apiGet<{ address: string; phone: string; email: string; departments: { name: string; email: string }[] }>('/api/v1/public/contact')
export const sendContact = (payload: Record<string, string>) => apiSend<{ received: boolean }>('/api/v1/public/contact', 'POST', payload)
export const searchSite = (q: string) => apiGet<Record<string, Array<{ slug: string; name?: string; title?: string; is_demo: boolean }>>>(`/api/v1/public/search?q=${encodeURIComponent(q)}`)
