"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { StatCard } from "./stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pill, CalendarDays, AlertTriangle, Loader2 } from "lucide-react"
import type { Medication, Appointment, Patient } from "@/lib/types"
import { toast } from "sonner"

export function PatientDashboard() {
  const { user } = useAuth()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [medications, setMedications] = useState<Medication[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [sosLoading, setSosLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setDataLoading(true)
    fetch(`/api/patients?userId=${user.id}`)
      .then((r) => r.json())
      .then((patients: Patient[]) => {
        if (patients.length > 0) {
          const p = patients[0]
          setPatient(p)
          return Promise.all([
            fetch(`/api/medications?patientId=${p.id}`).then((r) => r.json()),
            fetch(`/api/appointments?patientId=${p.id}`).then((r) => r.json()),
          ]).then(([meds, appts]) => {
            setMedications(Array.isArray(meds) ? meds : [])
            setAppointments(Array.isArray(appts) ? appts : [])
          })
        }
      })
      .finally(() => setDataLoading(false))
  }, [user])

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
      toast.success("Emergency alert sent! Help is on the way.")
    } catch {
      toast.error("Failed to send emergency alert")
    }
    setSosLoading(false)
  }

  const takenMeds = medications.filter((m) => m.status === "Taken").length
  const totalMeds = medications.length

  if (dataLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Patient Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <Button
          variant="destructive"
          size="lg"
          onClick={handleSOS}
          disabled={sosLoading || !patient}
          className="animate-pulse hover:animate-none"
        >
          {sosLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <AlertTriangle className="mr-2 h-4 w-4" />
          )}
          SOS Emergency
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="My Medications"
          value={totalMeds}
          icon={Pill}
          subtitle={`${takenMeds} taken, ${totalMeds - takenMeds} remaining`}
        />
        <StatCard
          title="My Appointments"
          value={appointments.length}
          icon={CalendarDays}
          subtitle={`${appointments.filter((a) => a.status === "Pending").length} pending`}
        />
        <StatCard
          title="Health Category"
          value={patient?.category || "—"}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Medications */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Pill className="h-4 w-4 text-primary" />
              My Medications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {medications.length === 0 ? (
              <p className="text-sm text-muted-foreground">No medications prescribed</p>
            ) : (
              <div className="flex flex-col gap-3">
                {medications.map((med) => (
                  <div key={med.id} className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{med.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {med.dosage} - {med.frequency} | Dr. {med.doctorName.replace("Dr. ", "")}
                      </p>
                      <p className="text-xs text-muted-foreground">Time: {med.scheduledTime}</p>
                    </div>
                    <MedStatusBadge status={med.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Appointments */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-primary" />
              My Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No appointments scheduled</p>
            ) : (
              <div className="flex flex-col gap-3">
                {appointments.map((appt) => (
                  <div key={appt.id} className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{appt.reason}</p>
                      <p className="text-xs text-muted-foreground">
                        {appt.doctorName} | {appt.date} at {appt.time}
                      </p>
                    </div>
                    <AppointmentBadge status={appt.status} />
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

function MedStatusBadge({ status }: { status: string }) {
  if (status === "Taken") return <Badge className="bg-success text-success-foreground hover:bg-success/90">Taken</Badge>
  if (status === "Missed") return <Badge variant="destructive">Missed</Badge>
  return <Badge variant="secondary">Pending</Badge>
}

function AppointmentBadge({ status }: { status: string }) {
  if (status === "Approved") return <Badge className="bg-success text-success-foreground hover:bg-success/90">Approved</Badge>
  if (status === "Rejected") return <Badge variant="destructive">Rejected</Badge>
  return <Badge variant="secondary">Pending</Badge>
}
