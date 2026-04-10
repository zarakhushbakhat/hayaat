export type Role = "admin" | "doctor" | "caregiver" | "patient"

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  createdAt: string
}

export interface Patient {
  id: string
  userId: string
  name: string
  age: number
  gender: "Male" | "Female" | "Other"
  category: "Elderly" | "Mental Health" | "General"
  medicalHistory: string
  allergies: string
  assignedDoctorId?: string
  assignedCaregiverId?: string
  createdAt: string
}

export interface Medication {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  name: string
  dosage: string
  frequency: string
  duration: string
  status: "Taken" | "Missed" | "Pending"
  scheduledTime: string
  createdAt: string
}

export interface Appointment {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  date: string
  time: string
  reason: string
  status: "Pending" | "Approved" | "Rejected"
  createdAt: string
}

export interface Emergency {
  id: string
  patientId: string
  patientName: string
  triggeredBy: string
  triggeredByRole: Role
  status: "Active" | "Resolved"
  criticalInfo: string
  timestamp: string
}

export interface DashboardStats {
  totalUsers: number
  usersByRole: Record<Role, number>
  totalPatients: number
  totalAppointments: number
  appointmentsByStatus: Record<string, number>
  medicationAdherence: {
    taken: number
    missed: number
    pending: number
  }
  activeEmergencies: number
}
