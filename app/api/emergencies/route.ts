import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Emergency from "@/models/Emergency"
import Patient from "@/models/Patient"

const transformEmerg = (e: any) => ({
  id: e._id.toString(),
  patientId: e.patientId.toString(),
  patientName: e.patientName,
  triggeredBy: e.triggeredBy.toString(),
  triggeredByRole: e.triggeredByRole,
  status: e.status,
  criticalInfo: e.criticalInfo,
  timestamp: e.timestamp,
  createdAt: e.createdAt,
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    await connectDB()

    let query: Record<string, any> = {}

    if (status) {
      query.status = status
    }

    const emergencies = await Emergency.find(query).lean()
    const result = emergencies.map(transformEmerg)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Get emergencies error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { patientId, triggeredBy, triggeredByRole } = await request.json()
    await connectDB()

    const patient = await Patient.findById(patientId)
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    const criticalInfo = `Patient: ${patient.name}, Age: ${patient.age}, Category: ${patient.category}. History: ${patient.medicalHistory}. Allergies: ${patient.allergies}.`

    const newEmergency = await Emergency.create({
      patientId,
      patientName: patient.name,
      triggeredBy,
      triggeredByRole,
      status: "Active",
      criticalInfo,
    })

    return NextResponse.json(transformEmerg(newEmergency), { status: 201 })
  } catch (error) {
    console.error("[v0] Create emergency error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to create emergency"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json()
    await connectDB()

    const emergency = await Emergency.findByIdAndUpdate(id, { status }, { new: true })

    if (!emergency) {
      return NextResponse.json({ error: "Emergency not found" }, { status: 404 })
    }

    return NextResponse.json(transformEmerg(emergency))
  } catch (error) {
    console.error("[v0] Update emergency error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to update emergency"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
