"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import type { User, Role } from "./types"

interface AuthContextType {
  user: Omit<User, "password"> | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (name: string, email: string, password: string, role: Role) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = "hayaat_user"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Omit<User, "password"> | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session from sessionStorage on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && parsed.id && parsed.email && parsed.role) {
          setUser(parsed)
        }
      }
    } catch {
      // Ignore parse errors
    }
    setIsLoading(false)
  }, [])

  // Persist user to sessionStorage on change
  useEffect(() => {
    if (user) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }, [user])

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (data.success && data.user) {
        const safeUser = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role || "patient",
          createdAt: data.user.createdAt,
        }
        setUser(safeUser)
        return { success: true }
      }
      return { success: false, error: data.error || "Invalid credentials" }
    } catch {
      return { success: false, error: "Network error" }
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string, role: Role) => {
    try {
      const safeRole = role || "patient"
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: safeRole }),
      })
      const data = await res.json()
      if (data.success && data.user) {
        const safeUser = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role || "patient",
          createdAt: data.user.createdAt,
        }
        setUser(safeUser)
        return { success: true }
      }
      return { success: false, error: data.error || "Registration failed" }
    } catch {
      return { success: false, error: "Network error" }
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
