"use client"

import { AuthProvider, useAuth } from "@/lib/auth-context"
import { FuelProvider } from "@/lib/fuel-context"
import { LoginForm } from "@/components/auth/login-form"
import { UserDashboard } from "@/components/dashboard/user-dashboard"
import { VendorDashboard } from "@/components/dashboard/vendor-dashboard"
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"

function AppContent() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <LoginForm />
  }

  switch (user?.role) {
    case "user":
      return <UserDashboard />
    case "vendor":
      return <VendorDashboard />
    case "admin":
      return <AdminDashboard />
    default:
      return <LoginForm />
  }
}

export default function Home() {
  return (
    <AuthProvider>
      <FuelProvider>
        <AppContent />
      </FuelProvider>
    </AuthProvider>
  )
}
