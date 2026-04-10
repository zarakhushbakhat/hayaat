"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { Heart, Shield, Clock, Users } from "lucide-react"
import { useEffect } from "react"

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login")
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard")
    }
  }, [isAuthenticated, isLoading, router])

  const handleSuccess = () => {
    router.push("/dashboard")
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel - branding */}
      <div className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex lg:w-1/2">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <Heart className="h-5 w-5" />
            </div>
            <span className="font-serif text-xl font-bold">Hayaat</span>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
            Smart Health & Medicine Management System
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-sidebar-foreground/70">
            A comprehensive platform for managing patient care, medication schedules, appointments, and emergency alerts across your healthcare organization.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Users, label: "Patient Management", desc: "Complete profiles & history" },
              { icon: Clock, label: "Medication Tracking", desc: "Schedules & reminders" },
              { icon: Shield, label: "Emergency Alerts", desc: "Real-time SOS system" },
              { icon: Heart, label: "Role-Based Access", desc: "Admin, Doctor, Caregiver" },
            ].map((feat) => (
              <div key={feat.label} className="flex flex-col gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-4">
                <feat.icon className="h-5 w-5 text-sidebar-primary" />
                <span className="text-sm font-medium">{feat.label}</span>
                <span className="text-xs text-sidebar-foreground/60">{feat.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-sidebar-foreground/40">
          Hayaat Healthcare Management System - Final Year Project
        </p>
      </div>

      {/* Right panel - auth form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-background p-6">
        <div className="mb-6 flex items-center gap-2 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Heart className="h-4 w-4" />
          </div>
          <span className="font-serif text-lg font-bold text-foreground">Hayaat</span>
        </div>

        {mode === "login" ? (
          <LoginForm onSwitchToRegister={() => setMode("register")} onSuccess={handleSuccess} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setMode("login")} onSuccess={handleSuccess} />
        )}
      </div>
    </div>
  )
}
