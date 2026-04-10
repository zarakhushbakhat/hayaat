import mongoose, { Schema, Document } from 'mongoose'

export interface IAppointment extends Document {
  patientId: mongoose.Types.ObjectId
  patientName: string
  doctorId: mongoose.Types.ObjectId
  doctorName: string
  date: string
  time: string
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
  createdAt: Date
  updatedAt: Date
}

const AppointmentSchema = new Schema<IAppointment>(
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
    date: {
      type: String,
      required: [true, 'Please provide appointment date'],
    },
    time: {
      type: String,
      required: [true, 'Please provide appointment time'],
    },
    reason: {
      type: String,
      required: [true, 'Please provide reason for appointment'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Appointment || mongoose.model<IAppointment>('Appointment', AppointmentSchema)
