import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { startInterview } from '../store/slices/interviewSlice'
import { interviewAPI } from '../services/api'
import { Play } from 'lucide-react'

function DashboardPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const [loading, setLoading] = useState(false)
  const [config, setConfig] = useState({
    role: 'Java Developer',
    difficulty: 'Medium',
    duration: 45,
  })

  const roles = [
    'Java Developer',
    'Full Stack Developer',
    'MERN Stack',
    'Data Analyst',
    'Fresher',
  ]

  const difficulties = ['Easy', 'Medium', 'Hard']
  const durations = [30, 45, 60, 90]

  const handleStartInterview = async () => {
    setLoading(true)
    try {
      const response = await interviewAPI.startInterview(
        config.role,
        config.difficulty,
        config.duration
      )

      const { interviewId } = response.data

      dispatch(
        startInterview({
          interviewId,
          status: 'intro',
        })
      )

      navigate(`/interview/${interviewId}`)
    } catch (error) {
      console.error('Failed to start interview:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600">Ready to practice your interview skills?</p>
      </div>

      {/* Interview Configuration */}
      <div className="glass rounded-lg p-8 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">Start New Interview</h2>

        <div className="space-y-6">
          {/* Role Selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Job Role</label>
            <select
              value={config.role}
              onChange={(e) => setConfig({ ...config, role: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Difficulty Level</label>
            <div className="flex gap-4">
              {difficulties.map((diff) => (
                <label key={diff} className="flex items-center">
                  <input
                    type="radio"
                    name="difficulty"
                    value={diff}
                    checked={config.difficulty === diff}
                    onChange={(e) =>
                      setConfig({ ...config, difficulty: e.target.value })
                    }
                    className="mr-2"
                  />
                  <span>{diff}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Duration Selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Duration (minutes)</label>
            <select
              value={config.duration}
              onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
            >
              {durations.map((dur) => (
                <option key={dur} value={dur}>
                  {dur} minutes
                </option>
              ))}
            </select>
          </div>

          {/* Summary */}
          <div className="bg-blue-50 rounded-lg p-4 space-y-2">
            <p className="text-sm">
              <strong>Role:</strong> {config.role}
            </p>
            <p className="text-sm">
              <strong>Level:</strong> {config.difficulty}
            </p>
            <p className="text-sm">
              <strong>Duration:</strong> {config.duration} minutes
            </p>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStartInterview}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Play className="w-5 h-5" />
            {loading ? 'Starting Interview...' : 'Start Interview'}
          </button>
        </div>
      </div>

      {/* Previous Interviews */}
      <div className="glass rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Recent Interviews</h2>
        <p className="text-gray-600 text-center py-8">
          No previous interviews yet. Start your first one to see your history here!
        </p>
      </div>
    </div>
  )
}

export default DashboardPage
