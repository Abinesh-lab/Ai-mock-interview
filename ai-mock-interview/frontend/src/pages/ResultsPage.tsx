import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { resultsAPI } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Download, Home } from 'lucide-react'

interface InterviewResults {
  overallScore: number
  dimensionScores: {
    technical: number
    communication: number
    confidence: number
    behavioral: number
  }
  strengths: string[]
  weaknesses: string[]
  readinessLevel: 'Not Ready' | 'Needs Practice' | 'Job Ready'
  transcript: string
}

function ResultsPage() {
  const { interviewId } = useParams<{ interviewId: string }>()
  const navigate = useNavigate()
  const [results, setResults] = useState<InterviewResults | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadResults()
  }, [interviewId])

  const loadResults = async () => {
    try {
      const response = await resultsAPI.getResults(interviewId || '')
      setResults(response.data.results)
    } catch (error) {
      console.error('Failed to load results:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Results not found</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  const chartData = [
    { name: 'Technical', value: results.dimensionScores.technical },
    { name: 'Communication', value: results.dimensionScores.communication },
    { name: 'Confidence', value: results.dimensionScores.confidence },
    { name: 'Behavioral', value: results.dimensionScores.behavioral },
  ]

  const getReadinessColor = (level: string) => {
    switch (level) {
      case 'Not Ready':
        return 'bg-red-100 text-red-800'
      case 'Needs Practice':
        return 'bg-yellow-100 text-yellow-800'
      case 'Job Ready':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleDownloadReport = () => {
    const reportContent = `
Interview Results Report
========================

Overall Score: ${results.overallScore}/100

Dimension Scores:
- Technical: ${results.dimensionScores.technical}/100
- Communication: ${results.dimensionScores.communication}/100
- Confidence: ${results.dimensionScores.confidence}/100
- Behavioral: ${results.dimensionScores.behavioral}/100

Readiness Level: ${results.readinessLevel}

Strengths:
${results.strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Areas for Improvement:
${results.weaknesses.map((w, i) => `${i + 1}. ${w}`).join('\n')}

Transcript:
${results.transcript}
    `

    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(reportContent)
    )
    element.setAttribute('download', `interview-results-${interviewId}.txt`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="space-y-8">
      {/* Overall Score */}
      <div className="glass rounded-lg p-8">
        <h1 className="text-3xl font-bold mb-6">Interview Results</h1>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 mb-2">Overall Performance Score</p>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-bold text-blue-600">{results.overallScore}</span>
              <span className="text-2xl text-gray-500">/100</span>
            </div>
          </div>
          <div className={`rounded-lg p-4 ${getReadinessColor(results.readinessLevel)}`}>
            <p className="font-bold text-lg">{results.readinessLevel}</p>
          </div>
        </div>
      </div>

      {/* Dimension Scores Chart */}
      <div className="glass rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Performance Breakdown</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#3b82f6" name="Score" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Strengths and Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4 text-green-600">Strengths</h3>
          <ul className="space-y-3">
            {results.strengths.map((strength, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4 text-orange-600">Areas to Improve</h3>
          <ul className="space-y-3">
            {results.weaknesses.map((weakness, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-orange-600 font-bold">!</span>
                <span className="text-gray-700">{weakness}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Transcript */}
      <div className="glass rounded-lg p-6">
        <h3 className="text-xl font-bold mb-4">Interview Transcript</h3>
        <div className="bg-gray-50 rounded p-4 max-h-64 overflow-y-auto">
          <p className="text-gray-700 whitespace-pre-wrap">{results.transcript}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 justify-center">
        <button
          onClick={handleDownloadReport}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          <Download className="w-5 h-5" />
          Download Report
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          <Home className="w-5 h-5" />
          Back to Dashboard
        </button>
      </div>
    </div>
  )
}

export default ResultsPage
