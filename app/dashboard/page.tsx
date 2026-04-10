"use client"

import { useAuth } from "@/lib/auth-context"
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"
import { DoctorDashboard } from "@/components/dashboard/doctor-dashboard"
import { CaregiverDashboard } from "@/components/dashboard/caregiver-dashboard"
import { PatientDashboard } from "@/components/dashboard/patient-dashboard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Loader2 } from "lucide-react"

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  const role = user.role

  switch (role) {
    case "admin":
      return <AdminDashboard />
    case "doctor":
      return <DoctorDashboard />
    case "caregiver":
      return <CaregiverDashboard />
    case "patient":
      return <PatientDashboard />
    default:
      return (
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-md border-destructive/30">
            <CardHeader className="text-center">
              <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />
              <CardTitle className="text-lg text-foreground">Unauthorized Role</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="mb-4 text-sm text-muted-foreground">
                {"Your account role \""}{String(role)}{"\" is not recognized. Please contact an administrator."}
              </p>
              <Button variant="outline" onClick={() => logout()}>
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      )
  }
}
