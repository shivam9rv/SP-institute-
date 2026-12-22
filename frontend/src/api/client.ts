export type Envelope<T> = {
  data: T
  meta: { page: number; page_size: number; total: number } | null
  error: { code: string; message: string } | null
}

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`)
  const body = (await response.json()) as Envelope<T>
  if (!response.ok || body.error) {
    throw new Error(body.error?.message ?? 'Request failed')
  }
  return body.data
}
