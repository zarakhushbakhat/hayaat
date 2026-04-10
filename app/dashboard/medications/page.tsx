"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Pill, Plus, Search, Loader2, CheckCircle, XCircle, Clock } from "lucide-react"
import type { Medication, Patient } from "@/lib/types"
import { toast } from "sonner"

export default function MedicationsPage() {
  const { user } = useAuth()
  const [medications, setMedications] = useState<Medication[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    patientId: "",
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
    scheduledTime: "",
  })

  const fetchData = () => {
    let medUrl = "/api/medications"
    if (user?.role === "doctor") medUrl += `?doctorId=${user.id}`
    if (user?.role === "patient") {
      fetch(`/api/patients?userId=${user.id}`)
        .then((r) => r.json())
        .then((pts: Patient[]) => {
          if (pts.length > 0) {
            fetch(`/api/medications?patientId=${pts[0].id}`)
              .then((r) => r.json())
              .then(setMedications)
          }
        })
      return
    }

    Promise.all([
      fetch(medUrl).then((r) => r.json()),
      fetch("/api/patients").then((r) => r.json()),
    ]).then(([meds, pts]) => {
      setMedications(meds)
      setPatients(pts)
    })
  }

  useEffect(() => {
    fetchData()
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const patient = patients.find((p) => p.id === form.patientId)
    try {
      await fetch("/api/medications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          patientName: patient?.name || "Unknown",
          doctorId: user?.id,
          doctorName: user?.name,
        }),
      })
      toast.success("Medication prescribed successfully")
      setDialogOpen(false)
      setForm({ patientId: "", name: "", dosage: "", frequency: "", duration: "", scheduledTime: "" })
      fetchData()
    } catch {
      toast.error("Failed to prescribe medication")
    }
    setLoading(false)
  }

  const handleStatusUpdate = async (id: string, status: "Taken" | "Missed") => {
    await fetch("/api/medications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })
    toast.success(`Medication marked as ${status.toLowerCase()}`)
    fetchData()
  }

  const filtered = medications.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.patientName.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || m.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const isDoctor = user?.role === "doctor"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Medication Management</h1>
          <p className="text-sm text-muted-foreground">{medications.length} prescriptions total</p>
        </div>
        {isDoctor && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Prescribe Medication
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Prescribe Medication</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label>Patient</Label>
                  <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label>Medication Name</Label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Metformin" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Dosage</Label>
                    <Input value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder="e.g., 500mg" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label>Frequency</Label>
                    <Input value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} placeholder="e.g., Twice daily" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Duration</Label>
                    <Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g., 3 months" required />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Scheduled Time</Label>
                  <Input type="time" value={form.scheduledTime} onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })} required />
                </div>
                <Button type="submit" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Prescribe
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
          <Input placeholder="Search medications or patients..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Taken">Taken</SelectItem>
            <SelectItem value="Missed">Missed</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Medication Table */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medication</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead className="hidden md:table-cell">Dosage</TableHead>
                <TableHead className="hidden md:table-cell">Frequency</TableHead>
                <TableHead className="hidden lg:table-cell">Time</TableHead>
                <TableHead>Status</TableHead>
                {(user?.role === "caregiver" || user?.role === "admin") && (
                  <TableHead>Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No medications found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((med) => (
                  <TableRow key={med.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-xs text-muted-foreground">{med.doctorName}</p>
                      </div>
                    </TableCell>
                    <TableCell>{med.patientName}</TableCell>
                    <TableCell className="hidden md:table-cell">{med.dosage}</TableCell>
                    <TableCell className="hidden md:table-cell">{med.frequency}</TableCell>
                    <TableCell className="hidden lg:table-cell">{med.scheduledTime}</TableCell>
                    <TableCell>
                      <MedStatusBadge status={med.status} />
                    </TableCell>
                    {(user?.role === "caregiver" || user?.role === "admin") && (
                      <TableCell>
                        {med.status === "Pending" && (
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" onClick={() => handleStatusUpdate(med.id, "Taken")} className="h-8 text-success">
                              <CheckCircle className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleStatusUpdate(med.id, "Missed")} className="h-8 text-destructive">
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

function MedStatusBadge({ status }: { status: string }) {
  if (status === "Taken") return <Badge className="bg-success text-success-foreground hover:bg-success/90"><CheckCircle className="mr-1 h-3 w-3" />Taken</Badge>
  if (status === "Missed") return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Missed</Badge>
  return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" />Pending</Badge>
}
