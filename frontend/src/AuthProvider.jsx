import { useState } from 'react'
import { AuthContext } from './auth-context'
import { api } from './api'

// Reads id and role from the JWT payload; returns null if missing or expired.
function userFromToken(token) {
  if (!token) return null
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const p = JSON.parse(atob(b64))
    if (p.exp * 1000 < Date.now()) return null
    return { id: p.id, role: p.role }
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const u = userFromToken(localStorage.getItem('token'))
    if (!u) localStorage.removeItem('token')
    return u
  })

  const login = async (email, password) => {
    const { token } = await api('/api/auth/login', { method: 'POST', body: { email, password } })
    localStorage.setItem('token', token)
    setUser(userFromToken(token))
  }

  const register = async (name, email, password) => {
    await api('/api/auth/register', { method: 'POST', body: { name, email, password } })
    await login(email, password)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}