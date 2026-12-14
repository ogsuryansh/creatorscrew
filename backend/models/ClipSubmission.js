import mongoose from 'mongoose'

const clipSubmissionSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    campaignTitle: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    creatorId: {
      type: String,
      required: true,
    },
    creatorEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    creatorName: {
      type: String,
      trim: true,
      default: '',
    },
    format: {
      type: String,
      enum: ['video_clips', 'ugc', 'linkedin', 'x'],
      default: 'video_clips',
    },
    postUrl: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['submitted', 'approved', 'rejected'],
      default: 'submitted',
    },
    cpmRate: {
      type: Number,
      default: 3.5,
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    comments: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    estimatedPayout: {
      type: Number,
      default: 0,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

export default mongoose.model('ClipSubmission', clipSubmissionSchema)
