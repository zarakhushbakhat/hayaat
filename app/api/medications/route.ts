import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Medication from "@/models/Medication"

const transformMed = (m: any) => ({
  id: m._id.toString(),
  patientId: m.patientId.toString(),
  patientName: m.patientName,
  doctorId: m.doctorId.toString(),
  doctorName: m.doctorName,
  name: m.name,
  dosage: m.dosage,
  frequency: m.frequency,
  duration: m.duration,
  status: m.status,
  scheduledTime: m.scheduledTime,
  createdAt: m.createdAt,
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

    const medications = await Medication.find(query).lean()
    const result = medications.map(transformMed)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Get medications error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    await connectDB()

    const newMed = await Medication.create({
      ...body,
      status: "Pending",
    })

    return NextResponse.json(transformMed(newMed), { status: 201 })
  } catch (error) {
    console.error("[v0] Create medication error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to create medication"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json()
    await connectDB()

    const med = await Medication.findByIdAndUpdate(id, { status }, { new: true })

    if (!med) {
      return NextResponse.json({ error: "Medication not found" }, { status: 404 })
    }

    return NextResponse.json(transformMed(med))
  } catch (error) {
    console.error("[v0] Update medication error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to update medication"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
