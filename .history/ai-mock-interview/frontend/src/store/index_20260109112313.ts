import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import interviewReducer from './slices/interviewSlice'
import analysisReducer from './slices/analysisSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    interview: interviewReducer,
    analysis: analysisReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export default store
