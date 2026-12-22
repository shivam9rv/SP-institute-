import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiSend } from '../../api/client'
import { useAuth, type AuthUser } from '../../lib/auth'

export function LoginPage({ portal }: { portal: 'student' | 'admin' }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      const path = portal === 'student' ? '/api/v1/auth/student/login' : '/api/v1/auth/staff/login'
      const payload =
        portal === 'student'
          ? { identifier: String(form.get('identifier')), password: String(form.get('password')) }
          : { email: String(form.get('identifier')), password: String(form.get('password')) }
      const data = await apiSend<{ access_token: string; user: AuthUser }>(path, 'POST', payload)
      login(data.access_token, data.user)
      navigate(portal === 'student' ? '/student' : '/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    }
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">{portal === 'student' ? 'Student login' : 'Staff login'}</h1>
      <p className="mt-3 text-sm text-[var(--color-blue)]">
        {portal === 'student'
          ? 'DEMO login: SPIT2026DEMO001 or zara.p@example.net / ChangeMeDemo!23'
          : 'DEMO staff login: xena.w@example.org / ChangeMeDemo!23'}
      </p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm">
          {portal === 'student' ? 'Student ID or email' : 'Staff email'}
          <input className="mt-1 w-full border px-3 py-2" name="identifier" required />
        </label>
        <label className="block text-sm">
          Password
          <input className="mt-1 w-full border px-3 py-2" type="password" name="password" required />
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" className="bg-[var(--color-navy)] px-4 py-2 text-sm text-white">
          Sign in
        </button>
      </form>
    </div>
  )
}
