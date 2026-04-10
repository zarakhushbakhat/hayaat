import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  name: string
  email: string
  password: string
  role: 'admin' | 'doctor' | 'caregiver' | 'patient'
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [3, 'Password must be at least 3 characters'],
      select: false, // Don't select password by default
    },
    role: {
      type: String,
      enum: ['admin', 'doctor', 'caregiver', 'patient'],
      default: 'patient',
    },
  },
  {
    timestamps: true,
  }
)

// Prevent model overwrite upon recompilation
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
