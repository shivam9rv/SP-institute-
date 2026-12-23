import { API_BASE } from '@/lib/config';

export type Envelope<T> = {
  data: T;
  meta: { page: number; page_size: number; total: number } | null;
  error: { code: string; message: string } | null;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type TokenReader = () => string | null;

let readToken: TokenReader = () => null;
let onUnauthorized: (() => void) | null = null;

export function configureApi(options: { readToken: TokenReader; onUnauthorized?: () => void }) {
  readToken = options.readToken;
  onUnauthorized = options.onUnauthorized ?? null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = readToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  let body: Envelope<T> | null = null;
  try {
    body = (await response.json()) as Envelope<T>;
  } catch {
    throw new ApiError('The institute service returned an unreadable response.', response.status);
  }

  if (response.status === 401) {
    onUnauthorized?.();
  }
  if (!response.ok || body.error) {
    throw new ApiError(body.error?.message ?? 'Request failed', response.status);
  }
  return body.data;
}

export function apiGet<T>(path: string) {
  return request<T>(path);
}

export function apiSend<T>(path: string, method: string, payload?: unknown) {
  return request<T>(path, {
    method,
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
}
