import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5006/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth API
export const authAPI = {
  register: (email: string, password: string, name: string) =>
    apiClient.post('/auth/register', { email, password, name }),
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  logout: () => apiClient.post('/auth/logout'),
  getProfile: () => apiClient.get('/auth/profile'),
}

// Interview API
export const interviewAPI = {
  startInterview: (role: string, difficulty: string, duration: number) =>
    apiClient.post('/interviews/start', { role, difficulty, duration }),
  getInterview: (interviewId: string) =>
    apiClient.get(`/interviews/${interviewId}`),
  submitAnswer: (interviewId: string, answer: any) =>
    apiClient.post(`/interviews/${interviewId}/answer`, answer),
  endInterview: (interviewId: string) =>
    apiClient.post(`/interviews/${interviewId}/end`),
  getHistory: () => apiClient.get('/interviews/history'),
}

// Results API
export const resultsAPI = {
  getResults: (interviewId: string) =>
    apiClient.get(`/interviews/${interviewId}/results`),
  getAnalytics: () => apiClient.get('/analytics/dashboard'),
}

// Transcription API
export const transcriptionAPI = {
  transcribeAudio: (audioBlob: Blob) => {
    const formData = new FormData()
    formData.append('audio', audioBlob)
    return apiClient.post('/transcription/transcribe', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export default apiClient
