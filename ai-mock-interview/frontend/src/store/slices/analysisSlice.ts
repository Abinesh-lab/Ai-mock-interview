import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface DimensionScore {
  technical: number
  communication: number
  confidence: number
  behavioral: number
}

interface Analysis {
  overallScore: number
  dimensionScores: DimensionScore
  strengths: string[]
  weaknesses: string[]
  readinessLevel: 'Not Ready' | 'Needs Practice' | 'Job Ready'
  transcript: string
  videoUrl?: string
  audioUrl?: string
  facialExpressions: Record<string, number>
  eyeContact: number
  posture: number
  voiceClarity: number
  fluency: number
  confidenceLevel: number
  stressHandling: number
}

interface AnalysisState {
  analyses: Analysis[]
  currentAnalysis: Analysis | null
  loading: boolean
  error: string | null
}

const initialState: AnalysisState = {
  analyses: [],
  currentAnalysis: null,
  loading: false,
  error: null,
}

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    setCurrentAnalysis(state, action: PayloadAction<Analysis>) {
      state.currentAnalysis = action.payload
      state.analyses.push(action.payload)
    },
    addAnalysis(state, action: PayloadAction<Analysis>) {
      state.analyses.push(action.payload)
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
    },
    clearAnalysis(state) {
      state.currentAnalysis = null
    },
  },
})

export const { setCurrentAnalysis, addAnalysis, setLoading, setError, clearAnalysis } =
  analysisSlice.actions
export default analysisSlice.reducer
