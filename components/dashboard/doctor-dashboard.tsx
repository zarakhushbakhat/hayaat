"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { StatCard } from "./stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, CalendarDays, Pill, CheckCircle, XCircle } from "lucide-react"
import type { Appointment, Patient, Medication } from "@/lib/types"
import { toast } from "sonner"

export function DoctorDashboard() {
  const { user } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [medications, setMedications] = useState<Medication[]>([])

  const fetchData = () => {
    if (!user) return
    Promise.all([
      fetch(`/api/patients?doctorId=${user.id}`).then((r) => r.json()),
      fetch(`/api/appointments?doctorId=${user.id}`).then((r) => r.json()),
      fetch(`/api/medications?doctorId=${user.id}`).then((r) => r.json()),
    ]).then(([p, a, m]) => {
      setPatients(Array.isArray(p) ? p : [])
      setAppointments(Array.isArray(a) ? a : [])
      setMedications(Array.isArray(m) ? m : [])
    })
  }

  useEffect(() => {
    fetchData()
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleAppointmentAction = async (id: string, status: "Approved" | "Rejected") => {
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })
    toast.success(`Appointment ${status.toLowerCase()}`)
    fetchData()
  }

  const pendingAppts = appointments.filter((a) => a.status === "Pending")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Doctor Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="My Patients" value={patients.length} icon={Users} />
        <StatCard title="My Appointments" value={appointments.length} icon={CalendarDays} subtitle={`${pendingAppts.length} pending approval`} />
        <StatCard title="Prescriptions" value={medications.length} icon={Pill} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Appointments */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-primary" />
              Pending Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingAppts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending appointments</p>
            ) : (
              <div className="flex flex-col gap-3">
                {pendingAppts.map((appt) => (
                  <div key={appt.id} className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{appt.patientName}</p>
                      <p className="text-xs text-muted-foreground">{appt.date} at {appt.time} - {appt.reason}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="default" onClick={() => handleAppointmentAction(appt.id, "Approved")}>
                        <CheckCircle className="mr-1 h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleAppointmentAction(appt.id, "Rejected")}>
                        <XCircle className="mr-1 h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Patients */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              My Patients
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patients.length === 0 ? (
              <p className="text-sm text-muted-foreground">No patients assigned</p>
            ) : (
              <div className="flex flex-col gap-3">
                {patients.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.age}y, {p.gender} - {p.category}</p>
                    </div>
                    <Badge variant="secondary">{p.category}</Badge>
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
