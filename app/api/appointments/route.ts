import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Appointment from "@/models/Appointment"

const transformAppt = (a: any) => ({
  id: a._id.toString(),
  patientId: a.patientId.toString(),
  patientName: a.patientName,
  doctorId: a.doctorId.toString(),
  doctorName: a.doctorName,
  date: a.date,
  time: a.time,
  reason: a.reason,
  status: a.status,
  createdAt: a.createdAt,
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const patientId = searchParams.get("patientId")
    const doctorId = searchParams.get("doctorId")
    const status = searchParams.get("status")

    await connectDB()

    let query: Record<string, any> = {}

    if (patientId) {
      query.patientId = patientId
    }

    if (doctorId) {
      query.doctorId = doctorId
    }

    if (status) {
      query.status = status
    }

    const appointments = await Appointment.find(query).lean()
    const result = appointments.map(transformAppt)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Get appointments error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    await connectDB()

    const newAppt = await Appointment.create({
      ...body,
      status: "Pending",
    })

    return NextResponse.json(transformAppt(newAppt), { status: 201 })
  } catch (error) {
    console.error("[v0] Create appointment error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to create appointment"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json()
    await connectDB()

    const appt = await Appointment.findByIdAndUpdate(id, { status }, { new: true })

    if (!appt) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 })
    }

    return NextResponse.json(transformAppt(appt))
  } catch (error) {
    console.error("[v0] Update appointment error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to update appointment"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
