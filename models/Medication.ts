import mongoose, { Schema, Document } from 'mongoose'

export interface IMedication extends Document {
  patientId: mongoose.Types.ObjectId
  patientName: string
  doctorId: mongoose.Types.ObjectId
  doctorName: string
  name: string
  dosage: string
  frequency: string
  duration: string
  status: 'Taken' | 'Missed' | 'Pending'
  scheduledTime: string
  createdAt: Date
  updatedAt: Date
}

const MedicationSchema = new Schema<IMedication>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'Patient',
      required: [true, 'Please provide a patient ID'],
    },
    patientName: {
      type: String,
      required: [true, 'Please provide patient name'],
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide a doctor ID'],
    },
    doctorName: {
      type: String,
      required: [true, 'Please provide doctor name'],
    },
    name: {
      type: String,
      required: [true, 'Please provide medication name'],
      trim: true,
    },
    dosage: {
      type: String,
      required: [true, 'Please provide dosage'],
    },
    frequency: {
      type: String,
      required: [true, 'Please provide frequency'],
    },
    duration: {
      type: String,
      required: [true, 'Please provide duration'],
    },
    status: {
      type: String,
      enum: ['Taken', 'Missed', 'Pending'],
      default: 'Pending',
    },
    scheduledTime: {
      type: String,
      default: '—',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Medication || mongoose.model<IMedication>('Medication', MedicationSchema)
