import mongoose from 'mongoose'

const submissionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['brand', 'creator'],
      default: 'brand',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      trim: true,
      default: '',
    },
    interest: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'disapproved'],
      default: 'pending',
    },
  },
  { timestamps: true }
)

export default mongoose.model('Submission', submissionSchema)
