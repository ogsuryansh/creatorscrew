import mongoose from 'mongoose'

const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    brandEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    formats: {
      type: [String],
      default: ['video_clips'],
    },
    cpmRate: {
      type: Number,
      default: 3.5,
    },
    budget: {
      type: Number,
      default: 2500,
    },
    brief: {
      type: String,
      trim: true,
      default: '',
    },
    sourceVideoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'disapproved'],
      default: 'pending',
    },
    reviewNote: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

export default mongoose.model('Campaign', campaignSchema)
