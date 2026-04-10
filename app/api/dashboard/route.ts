import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import User from "@/models/User"
import Patient from "@/models/Patient"
import Appointment from "@/models/Appointment"
import Medication from "@/models/Medication"
import Emergency from "@/models/Emergency"
import type { DashboardStats, Role } from "@/lib/types"

export async function GET() {
  try {
    await connectDB()

    // Get user counts by role
    const usersByRole: Record<Role, number> = {
      admin: await User.countDocuments({ role: "admin" }),
      doctor: await User.countDocuments({ role: "doctor" }),
      caregiver: await User.countDocuments({ role: "caregiver" }),
      patient: await User.countDocuments({ role: "patient" }),
    }

    // Get appointment counts by status
    const appointmentsByStatus: Record<string, number> = {
      Pending: await Appointment.countDocuments({ status: "Pending" }),
      Approved: await Appointment.countDocuments({ status: "Approved" }),
      Rejected: await Appointment.countDocuments({ status: "Rejected" }),
    }

    // Get medication adherence
    const medicationAdherence = {
      taken: await Medication.countDocuments({ status: "Taken" }),
      missed: await Medication.countDocuments({ status: "Missed" }),
      pending: await Medication.countDocuments({ status: "Pending" }),
    }

    const stats: DashboardStats = {
      totalUsers: await User.countDocuments(),
      usersByRole,
      totalPatients: await Patient.countDocuments(),
      totalAppointments: await Appointment.countDocuments(),
      appointmentsByStatus,
      medicationAdherence,
      activeEmergencies: await Emergency.countDocuments({ status: "Active" }),
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("[v0] Get dashboard stats error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
