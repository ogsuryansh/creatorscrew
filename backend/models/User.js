import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['creator', 'brand'],
      default: 'creator',
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    formats: {
      type: [String],
      enum: ['video_clips', 'ugc', 'linkedin', 'x'],
      default: [],
    },
    passwordHash: {
      type: String,
      default: null,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    authProvider: {
      type: String,
      enum: ['email', 'google'],
      default: 'email',
    },
    status: {
      type: String,
      enum: ['active', 'approved', 'suspended'],
      default: 'active',
    },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
