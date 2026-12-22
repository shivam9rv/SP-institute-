import { getStoredToken } from '../lib/auth'

export type Envelope<T> = {
  data: T
  meta: { page: number; page_size: number; total: number } | null
  error: { code: string; message: string } | null
}

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(init?.headers)
  if (!headers.has('Content-Type') && init?.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers })
  const body = (await response.json()) as Envelope<T>
  if (!response.ok || body.error) {
    throw new Error(body.error?.message ?? 'Request failed')
  }
  return body.data
}

export function apiGet<T>(path: string) {
  return request<T>(path)
}

export function apiSend<T>(path: string, method: string, payload?: unknown) {
  return request<T>(path, { method, body: payload ? JSON.stringify(payload) : undefined })
}
