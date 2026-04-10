"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarDays, Plus, Search, Loader2, CheckCircle, XCircle } from "lucide-react"
import type { Appointment, Patient } from "@/lib/types"
import { toast } from "sonner"
import { users } from "@/lib/data"

export default function AppointmentsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const doctors = users.filter((u) => u.role === "doctor")

  const [form, setForm] = useState({
    doctorId: "",
    date: "",
    time: "",
    reason: "",
  })

  const fetchData = () => {
    if (!user) return
    let apptUrl = "/api/appointments"
    if (user.role === "doctor") apptUrl += `?doctorId=${user.id}`
    if (user.role === "patient") {
      fetch(`/api/patients?userId=${user.id}`)
        .then((r) => r.json())
        .then((pts: Patient[]) => {
          if (pts.length > 0) {
            fetch(`/api/appointments?patientId=${pts[0].id}`)
              .then((r) => r.json())
              .then(setAppointments)
            setPatients(pts)
          }
        })
      return
    }

    Promise.all([
      fetch(apptUrl).then((r) => r.json()),
      fetch("/api/patients").then((r) => r.json()),
    ]).then(([appts, pts]) => {
      setAppointments(appts)
      setPatients(pts)
    })
  }

  useEffect(() => {
    fetchData()
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const doctor = doctors.find((d) => d.id === form.doctorId)
    const patientRecord = patients[0]

    try {
      await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patientRecord?.id,
          patientName: user?.name,
          doctorId: form.doctorId,
          doctorName: doctor?.name || "Unknown",
          date: form.date,
          time: form.time,
          reason: form.reason,
        }),
      })
      toast.success("Appointment requested successfully")
      setDialogOpen(false)
      setForm({ doctorId: "", date: "", time: "", reason: "" })
      fetchData()
    } catch {
      toast.error("Failed to request appointment")
    }
    setLoading(false)
  }

  const handleAction = async (id: string, status: "Approved" | "Rejected") => {
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })
    toast.success(`Appointment ${status.toLowerCase()}`)
    fetchData()
  }

  const filtered = appointments.filter((a) => {
    const matchesSearch =
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase()) ||
      a.reason.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || a.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const isPatient = user?.role === "patient"
  const canApprove = user?.role === "doctor" || user?.role === "admin"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Appointment Scheduling</h1>
          <p className="text-sm text-muted-foreground">{appointments.length} appointments total</p>
        </div>
        {isPatient && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Request Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Request Appointment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label>Doctor</Label>
                  <Select value={form.doctorId} onValueChange={(v) => setForm({ ...form, doctorId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent>
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label>Date</Label>
                    <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Time</Label>
                    <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Reason</Label>
                  <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Describe your reason for the appointment" required />
                </div>
                <Button type="submit" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Request Appointment
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search appointments..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Approved">Approved</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Appointments Table */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="hidden md:table-cell">Time</TableHead>
                <TableHead className="hidden lg:table-cell">Reason</TableHead>
                <TableHead>Status</TableHead>
                {canApprove && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No appointments found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((appt) => (
                  <TableRow key={appt.id}>
                    <TableCell className="font-medium">{appt.patientName}</TableCell>
                    <TableCell>{appt.doctorName}</TableCell>
                    <TableCell>{appt.date}</TableCell>
                    <TableCell className="hidden md:table-cell">{appt.time}</TableCell>
                    <TableCell className="hidden max-w-48 truncate lg:table-cell">{appt.reason}</TableCell>
                    <TableCell>
                      <ApptStatusBadge status={appt.status} />
                    </TableCell>
                    {canApprove && (
                      <TableCell>
                        {appt.status === "Pending" && (
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" onClick={() => handleAction(appt.id, "Approved")} className="h-8 text-success">
                              <CheckCircle className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleAction(appt.id, "Rejected")} className="h-8 text-destructive">
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function ApptStatusBadge({ status }: { status: string }) {
  if (status === "Approved") return <Badge className="bg-success text-success-foreground hover:bg-success/90"><CheckCircle className="mr-1 h-3 w-3" />Approved</Badge>
  if (status === "Rejected") return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Rejected</Badge>
  return <Badge variant="secondary">Pending</Badge>
}
