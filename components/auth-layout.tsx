"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"

interface AuthLayoutProps {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { isAuthenticated, isInitialized } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isInitialized) return

    // Redirect to login if not authenticated and not on login page
    if (!isAuthenticated && pathname !== "/login") {
      router.push("/login")
    }

    // Redirect to dashboard if authenticated and on login page
    if (isAuthenticated && pathname === "/login") {
      router.push("/")
    }
  }, [isAuthenticated, isInitialized, pathname, router])

  // Show nothing while checking auth state
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-foreground/60">Loading...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
