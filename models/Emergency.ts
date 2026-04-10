import mongoose, { Schema, Document } from 'mongoose'

export interface IEmergency extends Document {
  patientId: mongoose.Types.ObjectId
  patientName: string
  triggeredBy: mongoose.Types.ObjectId
  triggeredByRole: 'admin' | 'doctor' | 'caregiver' | 'patient'
  status: 'Active' | 'Resolved'
  criticalInfo: string
  timestamp: Date
  createdAt: Date
  updatedAt: Date
}

const EmergencySchema = new Schema<IEmergency>(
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
    triggeredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide user ID who triggered alert'],
    },
    triggeredByRole: {
      type: String,
      enum: ['admin', 'doctor', 'caregiver', 'patient'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Resolved'],
      default: 'Active',
    },
    criticalInfo: {
      type: String,
      required: [true, 'Please provide critical information'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Emergency || mongoose.model<IEmergency>('Emergency', EmergencySchema)
