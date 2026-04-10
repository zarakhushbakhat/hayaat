import mongoose, { Schema, Document } from 'mongoose'

export interface IPatient extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  category: 'Elderly' | 'Mental Health' | 'General'
  medicalHistory: string
  allergies: string
  assignedDoctorId?: mongoose.Types.ObjectId
  assignedCaregiverId?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const PatientSchema = new Schema<IPatient>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide a user ID'],
    },
    name: {
      type: String,
      required: [true, 'Please provide patient name'],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, 'Please provide age'],
      min: [0, 'Age must be a positive number'],
      max: [150, 'Age must be realistic'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Other',
    },
    category: {
      type: String,
      enum: ['Elderly', 'Mental Health', 'General'],
      default: 'General',
    },
    medicalHistory: {
      type: String,
      default: 'None',
    },
    allergies: {
      type: String,
      default: 'None',
    },
    assignedDoctorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    assignedCaregiverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Patient || mongoose.model<IPatient>('Patient', PatientSchema)
