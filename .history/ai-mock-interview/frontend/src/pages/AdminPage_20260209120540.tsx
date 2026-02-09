import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../services/api'
import { useAppSelector } from '../hooks/useRedux'
import { CheckCircle, XCircle, Clock, BarChart3, Eye, Play, FileText } from 'lucide-react'

interface Interview {
  _id: string
  userId: { _id: string; name: string; email: string }
  role: string
  difficulty: string
  overallScore: number
  dimensionScores?: {
    technical: number
    communication: number
    confidence: number
    behavioral: number
  }
  strengths?: string[]
  weaknesses?: string[]
  readinessLevel?: string
  transcript?: string
  answers?: Array<{ questionId: string; text: string; timestamp: number }>
  adminReview: {
    status: 'pending' | 'approved' | 'rejected'
    feedback?: string
    markedAt?: string
  }
  createdAt: string
}

interface Stats {
  totalPending: number
  totalApproved: number
  totalRejected: number
  totalInterviews: number
  avgOverallScore: number
}

function AdminPage() {
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  const [activeTab, setActiveTab] = useState<'pending' | 'reviewed'>('pending')
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null)
  const [feedback, setFeedback] = useState('')
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [error, setError] = useState('')

  // Check if user is admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/dashboard')
    }
  }, [user, navigate])

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadInterviews()
  }, [activeTab])

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      await loadInterviews()
      await loadStats()
    } catch (error: any) {
      console.error('Failed to load admin data:', error)
      if (error.response?.status === 403) {
        setError('Access denied. Admin privileges required.')
        navigate('/dashboard')
      } else {
        setError('Failed to load data. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const loadInterviews = async () => {
    try {
      const endpoint =
        activeTab === 'pending' ? '/admin/videos/pending' : '/admin/videos/reviewed'
      const response = await apiClient.get(endpoint)
      setInterviews(response.data.interviews || [])
    } catch (error: any) {
      console.error('Failed to load interviews:', error)
      if (error.response?.status === 403) {
        throw error
      }
      setInterviews([])
    }
  }

  const loadStats = async () => {
    try {
      const response = await apiClient.get('/admin/stats/summary')
      setStats(response.data.stats)
    } catch (error: any) {
      console.error('Failed to load stats:', error)
      if (error.response?.status === 403) {
        throw error
      }
    }
  }

  const handleOpenReview = (interview: Interview) => {
    setSelectedInterview(interview)
    setFeedback(interview.adminReview?.feedback || '')
    setShowReviewModal(true)
  }

  const handleMarkInterview = async (status: 'approved' | 'rejected') => {
    if (!selectedInterview) return

    try {
      await apiClient.post(`/admin/videos/${selectedInterview._id}/mark`, {
        status,
        feedback,
      })
      setShowReviewModal(false)
      setFeedback('')
      loadData()
    } catch (error) {
      console.error('Failed to mark interview:', error)
      alert('Failed to mark interview. Please try again.')
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />
      case 'approved':
        return <CheckCircle className="w-4 h-4" />
      case 'rejected':
        return <XCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  // Non-admin user check
  if (user && user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">You need admin privileges to access this page.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => loadData()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="glass rounded-lg p-8">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Review and approve interview submissions</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="glass rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Interviews</p>
                <p className="text-3xl font-bold mt-2">{stats.totalInterviews}</p>
              </div>
              <BarChart3 className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="glass rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pending Review</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.totalPending}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-600" />
            </div>
          </div>

          <div className="glass rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Approved</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalApproved}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="glass rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Rejected</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{stats.totalRejected}</p>
              </div>
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
          </div>

          <div className="glass rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Avg Score</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {stats.avgOverallScore.toFixed(1)}
                </p>
              </div>
              <BarChart3 className="w-10 h-10 text-blue-600" />
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="glass rounded-lg p-6">
        <div className="flex gap-4 border-b mb-6">
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-4 px-4 font-semibold transition-colors ${
              activeTab === 'pending'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Pending Review ({stats?.totalPending || 0})
          </button>
          <button
            onClick={() => setActiveTab('reviewed')}
            className={`pb-4 px-4 font-semibold transition-colors ${
              activeTab === 'reviewed'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Reviewed ({(stats?.totalApproved || 0) + (stats?.totalRejected || 0)})
          </button>
        </div>

        {interviews.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No interviews to display</p>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.map((interview) => (
              <div key={interview._id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div>
                      <h3 className="font-semibold text-lg">{interview.userId.name}</h3>
                      <p className="text-gray-600 text-sm">{interview.userId.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 ${getStatusBadge(interview.adminReview.status)}`}>
                      {getStatusIcon(interview.adminReview.status)}
                      {interview.adminReview.status.charAt(0).toUpperCase() +
                        interview.adminReview.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-gray-600 text-sm">Role</p>
                    <p className="font-semibold">{interview.role}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Difficulty</p>
                    <p className="font-semibold">{interview.difficulty}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Overall Score</p>
                    <p className="font-semibold text-lg">{interview.overallScore}/100</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Date</p>
                    <p className="font-semibold">
                      {new Date(interview.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {interview.adminReview.feedback && (
                  <div className="mb-4 p-3 bg-gray-100 rounded">
                    <p className="text-sm text-gray-600 font-semibold mb-1">Feedback:</p>
                    <p className="text-gray-800">{interview.adminReview.feedback}</p>
                  </div>
                )}

                <button
                  onClick={() => handleOpenReview(interview)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
                >
                  {activeTab === 'pending' ? 'Review' : 'View Details'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedInterview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-3xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {selectedInterview.adminReview.status === 'pending'
                ? 'Review Interview'
                : 'Interview Details'}
            </h2>

            {/* Candidate Info */}
            <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-gray-600 text-sm">Candidate</p>
                <p className="font-semibold">{selectedInterview.userId.name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Email</p>
                <p className="font-semibold">{selectedInterview.userId.email}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Role</p>
                <p className="font-semibold">{selectedInterview.role}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Difficulty</p>
                <p className="font-semibold">{selectedInterview.difficulty}</p>
              </div>
            </div>

            {/* Scores Section */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" /> Performance Scores
              </h3>
              <div className="text-center mb-4">
                <p className="text-gray-600 text-sm">Overall Score</p>
                <p className="text-4xl font-bold text-blue-600">
                  {selectedInterview.overallScore}/100
                </p>
                {selectedInterview.readinessLevel && (
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                    selectedInterview.readinessLevel === 'Job Ready' ? 'bg-green-100 text-green-800' :
                    selectedInterview.readinessLevel === 'Needs Practice' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {selectedInterview.readinessLevel}
                  </span>
                )}
              </div>
              {selectedInterview.dimensionScores && (
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="bg-white p-3 rounded">
                    <p className="text-gray-600 text-xs">Technical</p>
                    <p className="font-bold text-lg">{selectedInterview.dimensionScores.technical}</p>
                  </div>
                  <div className="bg-white p-3 rounded">
                    <p className="text-gray-600 text-xs">Communication</p>
                    <p className="font-bold text-lg">{selectedInterview.dimensionScores.communication}</p>
                  </div>
                  <div className="bg-white p-3 rounded">
                    <p className="text-gray-600 text-xs">Confidence</p>
                    <p className="font-bold text-lg">{selectedInterview.dimensionScores.confidence}</p>
                  </div>
                  <div className="bg-white p-3 rounded">
                    <p className="text-gray-600 text-xs">Behavioral</p>
                    <p className="font-bold text-lg">{selectedInterview.dimensionScores.behavioral}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {selectedInterview.strengths && selectedInterview.strengths.length > 0 && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-bold text-green-800 mb-2">Strengths</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    {selectedInterview.strengths.map((s, i) => (
                      <li key={i}>✓ {s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedInterview.weaknesses && selectedInterview.weaknesses.length > 0 && (
                <div className="p-4 bg-orange-50 rounded-lg">
                  <h4 className="font-bold text-orange-800 mb-2">Areas to Improve</h4>
                  <ul className="text-sm text-orange-700 space-y-1">
                    {selectedInterview.weaknesses.map((w, i) => (
                      <li key={i}>! {w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Transcript */}
            {selectedInterview.transcript && (
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                  <FileText className="w-5 h-5" /> Interview Transcript
                </h3>
                <div className="bg-gray-100 p-4 rounded-lg max-h-40 overflow-y-auto">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {selectedInterview.transcript || 'No transcript available'}
                  </p>
                </div>
              </div>
            )}

            {/* Answers */}
            {selectedInterview.answers && selectedInterview.answers.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-2">Answers ({selectedInterview.answers.length})</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedInterview.answers.map((answer, i) => (
                    <div key={i} className="bg-gray-100 p-3 rounded">
                      <p className="text-xs text-gray-500 mb-1">Answer {i + 1}</p>
                      <p className="text-sm">{answer.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Admin Feedback */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">
                {selectedInterview.adminReview.status === 'pending'
                  ? 'Add Feedback (Optional)'
                  : 'Admin Feedback'}
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                disabled={selectedInterview.adminReview.status !== 'pending'}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                rows={3}
                placeholder="Enter feedback for the candidate..."
              />
            </div>

            {/* Action Buttons */}
            {selectedInterview.adminReview.status === 'pending' && (
              <div className="flex gap-3 mb-3">
                <button
                  onClick={() => handleMarkInterview('rejected')}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5" /> Reject
                </button>
                <button
                  onClick={() => handleMarkInterview('approved')}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" /> Approve
                </button>
              </div>
            )}

            <button
              onClick={() => {
                setShowReviewModal(false)
                setFeedback('')
              }}
              className="w-full bg-gray-300 hover:bg-gray-400 text-gray-900 px-4 py-2 rounded transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPage
