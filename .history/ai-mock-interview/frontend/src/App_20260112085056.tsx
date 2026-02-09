import React, { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import InterviewPage from './pages/InterviewPage'
import ResultsPage from './pages/ResultsPage'
import AdminPage from './pages/AdminPage'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  useEffect(() => {
    // Request permissions for camera and microphone
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then(() => {
        console.log('Camera and microphone access granted')
      })
      .catch((err) => {
        console.warn('Camera/microphone access denied:', err)
      })
  }, [])

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Helmet>
          <title>AI Mock Interview Platform</title>
          <meta name="description" content="AI-powered mock interview platform with video and audio analysis" />
        </Helmet>
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/interview/:interviewId"
                element={
                  <ProtectedRoute>
                    <InterviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/results/:interviewId"
                element={
                  <ProtectedRoute>
                    <ResultsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    )
  }
  
  export default App
