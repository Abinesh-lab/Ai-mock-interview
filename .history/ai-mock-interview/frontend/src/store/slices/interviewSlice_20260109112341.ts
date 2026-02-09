import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface Answer {
  questionId: string
  text: string
  audioUrl?: string
  videoUrl?: string
  timestamp: number
}

interface InterviewState {
  interviewId: string | null
  currentRound: number
  currentQuestion: string | null
  answers: Answer[]
  isRecording: boolean
  isMuted: boolean
  videoEnabled: boolean
  audioLevel: number
  status: 'idle' | 'intro' | 'technical' | 'problem-solving' | 'behavioral' | 'stress' | 'closing' | 'completed'
  startTime: number | null
  endTime: number | null
}

const initialState: InterviewState = {
  interviewId: null,
  currentRound: 0,
  currentQuestion: null,
  answers: [],
  isRecording: false,
  isMuted: false,
  videoEnabled: true,
  audioLevel: 0,
  status: 'idle',
  startTime: null,
  endTime: null,
}

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview(
      state,
      action: PayloadAction<{ interviewId: string; status: string }>
    ) {
      state.interviewId = action.payload.interviewId
      state.status = action.payload.status as InterviewState['status']
      state.startTime = Date.now()
    },
    setCurrentRound(state, action: PayloadAction<number>) {
      state.currentRound = action.payload
    },
    setCurrentQuestion(state, action: PayloadAction<string>) {
      state.currentQuestion = action.payload
    },
    toggleRecording(state, action: PayloadAction<boolean>) {
      state.isRecording = action.payload
    },
    toggleMute(state) {
      state.isMuted = !state.isMuted
    },
    toggleVideo(state) {
      state.videoEnabled = !state.videoEnabled
    },
    setAudioLevel(state, action: PayloadAction<number>) {
      state.audioLevel = action.payload
    },
    addAnswer(state, action: PayloadAction<Answer>) {
      state.answers.push(action.payload)
    },
    updateStatus(state, action: PayloadAction<InterviewState['status']>) {
      state.status = action.payload
    },
    endInterview(state) {
      state.endTime = Date.now()
      state.status = 'completed'
    },
    resetInterview(state) {
      return initialState
    },
  },
})

export const {
  startInterview,
  setCurrentRound,
  setCurrentQuestion,
  toggleRecording,
  toggleMute,
  toggleVideo,
  setAudioLevel,
  addAnswer,
  updateStatus,
  endInterview,
  resetInterview,
} = interviewSlice.actions
export default interviewSlice.reducer
