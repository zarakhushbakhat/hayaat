import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import User from "@/models/User"
import Patient from "@/models/Patient"

export async function POST(request: Request) {
  try {
    const { name, email, password, role: rawRole } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Name, email, and password are required" },
        { status: 400 }
      )
    }

    // Default to "patient" if no role provided or invalid
    const validRoles = ["admin", "doctor", "caregiver", "patient"]
    const role = validRoles.includes(rawRole) ? rawRole : "patient"

    // Connect to MongoDB
    await connectDB()

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Email already registered" },
        { status: 409 }
      )
    }

    // Create new user
    const newUser = await User.create({
      name,
      email,
      password,
      role,
    })

    // Automatically create a Patient record for patient-role users
    if (role === "patient") {
      await Patient.create({
        userId: newUser._id,
        name,
        age: 0,
        gender: "Other",
        category: "General",
        medicalHistory: "None",
        allergies: "None",
      })
    }

    // Return user data without password
    const safeUser = {
      id: newUser._id.toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt,
    }

    return NextResponse.json({ success: true, user: safeUser }, { status: 201 })
  } catch (error) {
    console.error("[v0] Register error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 })
  }
}
