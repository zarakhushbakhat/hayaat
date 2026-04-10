"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { StatCard } from "./stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Pill, Users } from "lucide-react"
import type { Medication, Emergency } from "@/lib/types"

export function CaregiverDashboard() {
  const { user } = useAuth()
  const [missedMeds, setMissedMeds] = useState<Medication[]>([])
  const [pendingMeds, setPendingMeds] = useState<Medication[]>([])
  const [emergencies, setEmergencies] = useState<Emergency[]>([])

  useEffect(() => {
    Promise.all([
      fetch("/api/medications?status=Missed").then((r) => r.json()),
      fetch("/api/medications?status=Pending").then((r) => r.json()),
      fetch("/api/emergencies?status=Active").then((r) => r.json()),
    ]).then(([missed, pending, em]) => {
      setMissedMeds(Array.isArray(missed) ? missed : [])
      setPendingMeds(Array.isArray(pending) ? pending : [])
      setEmergencies(Array.isArray(em) ? em : [])
    })
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Caregiver Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Missed Medications" value={missedMeds.length} icon={Pill} className={missedMeds.length > 0 ? "border-destructive/30 bg-destructive/5" : ""} />
        <StatCard title="Pending Medications" value={pendingMeds.length} icon={Pill} />
        <StatCard title="Active Emergencies" value={emergencies.length} icon={AlertTriangle} className={emergencies.length > 0 ? "border-destructive/30 bg-destructive/5" : ""} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Missed Medication Alerts */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Pill className="h-4 w-4 text-destructive" />
              Missed Medication Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {missedMeds.length === 0 ? (
              <p className="text-sm text-muted-foreground">No missed medications</p>
            ) : (
              <div className="flex flex-col gap-3">
                {missedMeds.map((med) => (
                  <div key={med.id} className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{med.patientName}</p>
                      <Badge variant="destructive">Missed</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {med.name} {med.dosage} - {med.frequency}
                    </p>
                    <p className="text-xs text-muted-foreground">Scheduled: {med.scheduledTime}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency Alerts */}
        <Card className={emergencies.length > 0 ? "border-destructive/30" : "border-border/50"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className={`h-4 w-4 ${emergencies.length > 0 ? "text-destructive" : "text-primary"}`} />
              Emergency Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {emergencies.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active emergencies</p>
            ) : (
              <div className="flex flex-col gap-3">
                {emergencies.map((em) => (
                  <div key={em.id} className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{em.patientName}</p>
                      <Badge variant="destructive">Active</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{em.criticalInfo}</p>
                    <p className="text-xs text-muted-foreground">
                      Triggered: {new Date(em.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
