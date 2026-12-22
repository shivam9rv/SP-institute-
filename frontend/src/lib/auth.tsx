import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type AuthUser = {
  id: string
  full_name: string
  email: string
  roles: string[]
  portal: string
  student_id?: string | null
  is_demo?: boolean
}

type AuthState = {
  token: string | null
  user: AuthUser | null
  login: (token: string, user: AuthUser) => void
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)
const TOKEN_KEY = 'spit.access'
const USER_KEY = 'spit.user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  })

  const value = useMemo<AuthState>(
    () => ({
      token,
      user,
      login: (nextToken, nextUser) => {
        sessionStorage.setItem(TOKEN_KEY, nextToken)
        sessionStorage.setItem(USER_KEY, JSON.stringify(nextUser))
        setToken(nextToken)
        setUser(nextUser)
      },
      logout: () => {
        sessionStorage.removeItem(TOKEN_KEY)
        sessionStorage.removeItem(USER_KEY)
        setToken(null)
        setUser(null)
      },
    }),
    [token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('AuthProvider missing')
  return ctx
}

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}
