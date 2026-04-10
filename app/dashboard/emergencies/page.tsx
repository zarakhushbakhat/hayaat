"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertTriangle, CheckCircle, Clock, Loader2, Siren } from "lucide-react"
import type { Emergency, Patient } from "@/lib/types"
import { toast } from "sonner"

export default function EmergenciesPage() {
  const { user } = useAuth()
  const [emergencies, setEmergencies] = useState<Emergency[]>([])
  const [patient, setPatient] = useState<Patient | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sosLoading, setSosLoading] = useState(false)

  const fetchData = () => {
    let url = "/api/emergencies"
    if (statusFilter !== "all") url += `?status=${statusFilter}`
    fetch(url).then((r) => r.json()).then(setEmergencies)

    if (user?.role === "patient") {
      fetch(`/api/patients?userId=${user.id}`)
        .then((r) => r.json())
        .then((pts: Patient[]) => {
          if (pts.length > 0) setPatient(pts[0])
        })
    }
  }

  useEffect(() => {
    fetchData()
  }, [user, statusFilter]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSOS = async () => {
    if (!patient || !user) return
    setSosLoading(true)
    try {
      await fetch("/api/emergencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patient.id,
          triggeredBy: user.id,
          triggeredByRole: user.role,
        }),
      })
      toast.success("Emergency alert sent! Medical team has been notified.")
      fetchData()
    } catch {
      toast.error("Failed to send emergency alert")
    }
    setSosLoading(false)
  }

  const handleResolve = async (id: string) => {
    await fetch("/api/emergencies", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "Resolved" }),
    })
    toast.success("Emergency resolved")
    fetchData()
  }

  const activeCount = emergencies.filter((e) => e.status === "Active").length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Emergency Alerts</h1>
          <p className="text-sm text-muted-foreground">
            {activeCount > 0 ? `${activeCount} active alert${activeCount > 1 ? "s" : ""}` : "No active emergencies"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Alerts</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
          {(user?.role === "patient" || user?.role === "caregiver") && (
            <Button
              variant="destructive"
              size="lg"
              onClick={handleSOS}
              disabled={sosLoading || (user.role === "patient" && !patient)}
              className="animate-pulse hover:animate-none"
            >
              {sosLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Siren className="mr-2 h-4 w-4" />
              )}
              Trigger SOS
            </Button>
          )}
        </div>
      </div>

      {/* Active Emergencies */}
      {emergencies.filter((e) => e.status === "Active").length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Active Emergencies
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {emergencies
              .filter((e) => e.status === "Active")
              .map((em) => (
                <Card key={em.id} className="border-destructive/30 bg-destructive/5">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base text-foreground">{em.patientName}</CardTitle>
                      <Badge variant="destructive" className="animate-pulse">
                        <Siren className="mr-1 h-3 w-3" />
                        ACTIVE
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-3">
                      <div className="rounded-lg bg-card p-3">
                        <p className="text-xs font-medium text-muted-foreground">Critical Information</p>
                        <p className="mt-1 text-sm text-foreground">{em.criticalInfo}</p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(em.timestamp).toLocaleString()}
                        </span>
                        <span className="capitalize">By: {em.triggeredByRole}</span>
                      </div>
                      {(user?.role === "admin" || user?.role === "caregiver") && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolve(em.id)}
                          className="mt-1"
                        >
                          <CheckCircle className="mr-2 h-3.5 w-3.5" />
                          Mark as Resolved
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* Resolved Emergencies */}
      {emergencies.filter((e) => e.status === "Resolved").length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-muted-foreground">
            <CheckCircle className="h-5 w-5" />
            Resolved Emergencies
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {emergencies
              .filter((e) => e.status === "Resolved")
              .map((em) => (
                <Card key={em.id} className="border-border/50 opacity-75">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base text-foreground">{em.patientName}</CardTitle>
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Resolved
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{em.criticalInfo}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(em.timestamp).toLocaleString()} | By: {em.triggeredByRole}
                    </p>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}

      {emergencies.length === 0 && (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <h3 className="text-lg font-medium text-foreground">All Clear</h3>
            <p className="mt-1 text-sm text-muted-foreground">No emergency alerts to display</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
