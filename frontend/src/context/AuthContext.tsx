import React, { createContext, useContext, useEffect, useState } from 'react'
import { getUserProfile } from '../apis/admins/user.api'

type User = {
  email: string
  name?: string
  role?: string[]
}

type AuthContextType = {
  user: User | null
  login: (email: string) => void
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const raw = localStorage.getItem('mock_user')
    if (raw) {
      try {
        setUser(JSON.parse(raw))
      } catch (err) {
        console.warn('Failed to parse mock_user', err)
      }
    }

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    if (!token) {
      setLoading(false)
      return
    }

    ;(async () => {
      try {
        const resp = await getUserProfile()
        const u = resp.data
        const mapped = { email: u.email, name: u.fullName || u.username, role: u.roles }
        setUser(mapped)
      } catch (err: any) {
        console.error('Failed to restore user from profile API', err)
        const status = err?.response?.status
        if (status === 401) {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('mock_user')
        }
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  function login(email: string) {
    const u: User = { email, name: email.split('@')[0], role: ['admin'] }
    setUser(u)
  }

  function logout() {
    setUser(null)
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  return <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export default AuthContext
