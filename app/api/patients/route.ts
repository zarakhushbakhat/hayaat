import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Patient from "@/models/Patient"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const doctorId = searchParams.get("doctorId")
    const userId = searchParams.get("userId")

    await connectDB()

    let query: Record<string, any> = {}

    if (doctorId) {
      query.assignedDoctorId = doctorId
    }

    if (userId) {
      query.userId = userId
    }

    const patients = await Patient.find(query).lean()

    // Transform MongoDB documents to match frontend format
    const result = patients.map((p) => ({
      id: p._id.toString(),
      userId: p.userId.toString(),
      name: p.name,
      age: p.age,
      gender: p.gender,
      category: p.category,
      medicalHistory: p.medicalHistory,
      allergies: p.allergies,
      assignedDoctorId: p.assignedDoctorId?.toString(),
      assignedCaregiverId: p.assignedCaregiverId?.toString(),
      createdAt: p.createdAt,
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Get patients error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    await connectDB()

    const newPatient = await Patient.create(body)

    // Transform response
    const result = {
      id: newPatient._id.toString(),
      userId: newPatient.userId.toString(),
      name: newPatient.name,
      age: newPatient.age,
      gender: newPatient.gender,
      category: newPatient.category,
      medicalHistory: newPatient.medicalHistory,
      allergies: newPatient.allergies,
      assignedDoctorId: newPatient.assignedDoctorId?.toString(),
      assignedCaregiverId: newPatient.assignedCaregiverId?.toString(),
      createdAt: newPatient.createdAt,
    }

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error("[v0] Create patient error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to create patient"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
