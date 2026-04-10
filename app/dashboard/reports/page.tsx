"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatCard } from "@/components/dashboard/stat-card"
import { Users, UserCheck, CalendarDays, AlertTriangle, Pill, BarChart3 } from "lucide-react"
import type { DashboardStats } from "@/lib/types"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts"

export default function ReportsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setStats)
  }, [])

  if (!stats) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <div className="h-7 w-48 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  const userRoleData = [
    { name: "Admins", count: stats.usersByRole.admin, fill: "var(--color-chart-1)" },
    { name: "Doctors", count: stats.usersByRole.doctor, fill: "var(--color-chart-2)" },
    { name: "Caregivers", count: stats.usersByRole.caregiver, fill: "var(--color-chart-3)" },
    { name: "Patients", count: stats.usersByRole.patient, fill: "var(--color-chart-4)" },
  ]

  const appointmentData = [
    { name: "Pending", value: stats.appointmentsByStatus.Pending, fill: "var(--color-chart-4)" },
    { name: "Approved", value: stats.appointmentsByStatus.Approved, fill: "var(--color-chart-2)" },
    { name: "Rejected", value: stats.appointmentsByStatus.Rejected, fill: "var(--color-chart-5)" },
  ]

  const medicationData = [
    { name: "Taken", value: stats.medicationAdherence.taken, fill: "var(--color-chart-2)" },
    { name: "Missed", value: stats.medicationAdherence.missed, fill: "var(--color-chart-5)" },
    { name: "Pending", value: stats.medicationAdherence.pending, fill: "var(--color-chart-4)" },
  ]

  const totalMeds = stats.medicationAdherence.taken + stats.medicationAdherence.missed + stats.medicationAdherence.pending
  const adherenceRate = totalMeds > 0 ? Math.round((stats.medicationAdherence.taken / totalMeds) * 100) : 0

  // Simulated trend data for line chart
  const trendData = [
    { month: "Jan", patients: 1, appointments: 2, emergencies: 0 },
    { month: "Feb", patients: 2, appointments: 3, emergencies: 1 },
    { month: "Mar", patients: 3, appointments: 5, emergencies: 2 },
    { month: "Apr", patients: 3, appointments: 4, emergencies: 1 },
    { month: "May", patients: 3, appointments: 6, emergencies: 1 },
    { month: "Jun", patients: 3, appointments: 5, emergencies: 0 },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground">Comprehensive system analytics and reporting dashboard</p>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard title="Patients" value={stats.totalPatients} icon={UserCheck} />
        <StatCard title="Appointments" value={stats.totalAppointments} icon={CalendarDays} />
        <StatCard title="Adherence Rate" value={`${adherenceRate}%`} icon={Pill} />
        <StatCard title="Emergencies" value={stats.activeEmergencies} icon={AlertTriangle} />
        <StatCard title="Doctors" value={stats.usersByRole.doctor} icon={Users} />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              Users by Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={userRoleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {userRoleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Pill className="h-4 w-4 text-primary" />
              Medication Adherence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={medicationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {medicationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-primary" />
              Appointment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={appointmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {appointmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" />
              Monthly Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: "8px", fontSize: "12px" }} />
                <Legend />
                <Line type="monotone" dataKey="patients" stroke="var(--color-chart-1)" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="appointments" stroke="var(--color-chart-2)" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="emergencies" stroke="var(--color-chart-5)" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Summary Table */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base">Summary Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryItem label="Total Medications" value={totalMeds.toString()} detail={`${adherenceRate}% adherence`} />
            <SummaryItem label="Pending Appointments" value={stats.appointmentsByStatus.Pending.toString()} detail="Awaiting approval" />
            <SummaryItem label="Active Emergencies" value={stats.activeEmergencies.toString()} detail={stats.activeEmergencies > 0 ? "Requires attention" : "All clear"} />
            <SummaryItem label="Missed Medications" value={stats.medicationAdherence.missed.toString()} detail="Needs follow-up" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function SummaryItem({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-lg border border-border/50 p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="font-serif text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </div>
  )
}
