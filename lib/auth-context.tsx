"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type UserRole = "user" | "vendor" | "admin"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
}

interface AuthContextType {
  user: User | null
  login: (email: string, role: UserRole) => void
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const login = (email: string, role: UserRole) => {
    const mockUser: User = {
      id: `user-${Date.now()}`,
      name: role === "admin" ? "Admin User" : role === "vendor" ? "Petrol Bunk Owner" : "John Doe",
      email,
      phone: "+91 98765 43210",
      role,
    }
    setUser(mockUser)
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
