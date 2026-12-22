import { apiGet } from './client'

export type HeroButton = { label: string; href: string }

export type HomePayload = {
  hero: { headline: string; body?: string | null; buttons: HeroButton[] }
  introduction?: { heading?: string | null; body?: string | null } | null
  programmes: unknown[]
  departments: unknown[]
  why_choose?: { heading?: string | null; body?: string | null } | null
  research?: { heading?: string | null; body?: string | null } | null
  campus_life?: { heading?: string | null; body?: string | null } | null
  news: unknown[]
  events: unknown[]
  admission_announcement?: { heading?: string | null; body?: string | null } | null
  testimonials: unknown[]
  partners: unknown[]
  gallery: unknown[]
  important_links: { label: string; href: string }[]
  announcements: { id: string; title: string; href?: string | null; is_demo: boolean }[]
  is_placeholder: boolean
}

export type NavigationPayload = {
  header: { label: string; href: string }[]
  footer: { label: string; href: string }[]
  important_links: { label: string; href: string }[]
}

export function fetchHome() {
  return apiGet<HomePayload>('/api/v1/public/home')
}

export function fetchNavigation() {
  return apiGet<NavigationPayload>('/api/v1/public/navigation')
}
