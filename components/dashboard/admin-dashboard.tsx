"use client"

import { useEffect, useState } from "react"
import { StatCard } from "./stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, UserCheck, CalendarDays, AlertTriangle, Pill, Activity } from "lucide-react"
import type { DashboardStats, Appointment, Emergency } from "@/lib/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [emergencies, setEmergencies] = useState<Emergency[]>([])

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard").then((r) => r.json()),
      fetch("/api/appointments").then((r) => r.json()),
      fetch("/api/emergencies?status=Active").then((r) => r.json()),
    ]).then(([s, a, e]) => {
      setStats(s)
      setAppointments(a)
      setEmergencies(e)
    })
  }, [])

  if (!stats) {
    return <DashboardSkeleton />
  }

  const appointmentChartData = [
    { name: "Pending", value: stats.appointmentsByStatus.Pending, fill: "var(--color-chart-4)" },
    { name: "Approved", value: stats.appointmentsByStatus.Approved, fill: "var(--color-chart-2)" },
    { name: "Rejected", value: stats.appointmentsByStatus.Rejected, fill: "var(--color-chart-5)" },
  ]

  const medicationChartData = [
    { name: "Taken", value: stats.medicationAdherence.taken, fill: "var(--color-chart-2)" },
    { name: "Missed", value: stats.medicationAdherence.missed, fill: "var(--color-chart-5)" },
    { name: "Pending", value: stats.medicationAdherence.pending, fill: "var(--color-chart-4)" },
  ]

  const userRoleData = [
    { name: "Admins", count: stats.usersByRole.admin },
    { name: "Doctors", count: stats.usersByRole.doctor },
    { name: "Caregivers", count: stats.usersByRole.caregiver },
    { name: "Patients", count: stats.usersByRole.patient },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">System overview and analytics</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} subtitle={`${stats.usersByRole.doctor} doctors, ${stats.usersByRole.patient} patients`} />
        <StatCard title="Total Patients" value={stats.totalPatients} icon={UserCheck} />
        <StatCard title="Appointments" value={stats.totalAppointments} icon={CalendarDays} subtitle={`${stats.appointmentsByStatus.Pending} pending`} />
        <StatCard title="Active Emergencies" value={stats.activeEmergencies} icon={AlertTriangle} className={stats.activeEmergencies > 0 ? "border-destructive/30 bg-destructive/5" : ""} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Users by Role */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              Users by Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={userRoleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Medication Adherence */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Pill className="h-4 w-4 text-primary" />
              Medication Adherence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={medicationChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {medicationChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Appointments */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-primary" />
              Recent Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {appointments.slice(0, 5).map((appt) => (
                <div key={appt.id} className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{appt.patientName}</p>
                    <p className="text-xs text-muted-foreground">{appt.doctorName} - {appt.date}</p>
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Appointment Status Chart */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" />
              Appointment Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={appointmentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {appointmentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Active Emergencies */}
      {emergencies.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Active Emergency Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {emergencies.map((em) => (
                <div key={em.id} className="rounded-lg border border-destructive/20 bg-card px-4 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">{em.patientName}</p>
                    <Badge variant="destructive">Active</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{em.criticalInfo}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Triggered: {new Date(em.timestamp).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const variant = status === "Approved" ? "default" : status === "Rejected" ? "destructive" : "secondary"
  return <Badge variant={variant}>{status}</Badge>
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="h-7 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  )
}
