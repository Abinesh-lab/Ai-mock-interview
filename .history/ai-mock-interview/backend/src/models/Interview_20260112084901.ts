import mongoose, { Document, Schema } from 'mongoose'

export interface IInterview extends Document {
  userId: mongoose.Types.ObjectId
  role: string
  difficulty: string
  duration: number
  status: 'not_started' | 'in_progress' | 'completed'
  startTime: Date
  endTime?: Date
  totalQuestions?: number
  recordingUrl?: string
  answers: Array<{
    questionId: string
    text: string
    audioUrl?: string
    videoUrl?: string
    timestamp: number
  }>
  overallScore?: number
  dimensionScores?: {
    technical: number
    communication: number
    confidence: number
    behavioral: number
  }
  strengths?: string[]
  weaknesses?: string[]
  readinessLevel?: 'Not Ready' | 'Needs Practice' | 'Job Ready'
  transcript?: string
  sentToAdmin?: boolean
  adminReview?: {
    status: 'pending' | 'approved' | 'rejected'
    feedback?: string
    markedBy?: mongoose.Types.ObjectId
    markedAt?: Date
  }
  createdAt: Date
  updatedAt: Date
}

const interviewSchema = new Schema<IInterview>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ['Java Developer', 'Full Stack Developer', 'MERN Stack', 'Data Analyst', 'Fresher'],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Easy', 'Medium', 'Hard'],
    },
    duration: {
      type: Number,
      required: true,
      default: 45,
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    totalQuestions: {
      type: Number,
      default: 6,
      min: 1,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: Date,
    answers: [
      {
        questionId: String,
        text: String,
        audioUrl: String,
        videoUrl: String,
        timestamp: Number,
      },
    ],
    recordingUrl: String,
    overallScore: Number,
    dimensionScores: {
      technical: Number,
      communication: Number,
      confidence: Number,
      behavioral: Number,
    },
    strengths: [String],
    weaknesses: [String],
    readinessLevel: {
      type: String,
      enum: ['Not Ready', 'Needs Practice', 'Job Ready'],
    },
    transcript: String,
    sentToAdmin: {
      type: Boolean,
      default: false,
    },
    adminReview: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
      },
      feedback: String,
      markedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
      markedAt: Date,
    },
  },
  { timestamps: true }
)

export default mongoose.model<IInterview>('Interview', interviewSchema)
