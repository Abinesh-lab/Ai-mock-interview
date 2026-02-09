import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import VideoComponent from '../components/VideoComponent'
import speechService from '../services/speechService'
import { interviewAPI } from '../services/api'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { updateStatus, endInterview } from '../store/slices/interviewSlice'

const INTERVIEW_QUESTIONS = {
  'Java Developer': [
    'Tell me about your experience with Java. What projects have you worked on?',
    'Explain the concept of encapsulation and its importance in OOP.',
    'What is the difference between ArrayList and LinkedList?',
    'How do you handle exceptions in Java?',
    'Tell me about a challenging problem you solved using Java.',
    'What are design patterns? Can you give examples?',
  ],
  'Full Stack Developer': [
    'Describe your experience with full-stack development.',
    'What is the difference between SQL and NoSQL databases?',
    'Explain the concept of REST API.',
    'How do you approach responsive web design?',
    'Tell me about your experience with front-end frameworks.',
    'How do you handle state management in your applications?',
  ],
  'MERN Stack': [
    'What is the MERN stack and why did you choose it?',
    'Explain React hooks and their advantages.',
    'How do you manage state in a React application?',
    'What is MongoDB and when would you use it?',
    'Describe your experience with Express.js.',
    'How do you handle authentication in MERN applications?',
  ],
  'Data Analyst': [
    'What experience do you have with data analysis?',
    'Explain the difference between correlation and causation.',
    'How do you approach data cleaning?',
    'What tools do you use for data visualization?',
    'Tell me about a data analysis project you completed.',
    'How do you communicate findings to non-technical stakeholders?',
  ],
  'Fresher': [
    'Tell me about yourself and your background.',
    'What attracted you to this role?',
    'What skills do you bring to the team?',
    'Describe a challenge you overcame in your studies.',
    'Why should we hire you?',
    'Where do you see yourself in 5 years?',
  ],
}

function InterviewPage() {
  const { interviewId } = useParams<{ interviewId: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { status } = useAppSelector((state) => state.interview)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [questions, setQuestions] = useState<string[]>([])
  const [interviwerSpoken, setInterviewerSpoken] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(45 * 60) // 45 minutes in seconds
  const [isEnding, setIsEnding] = useState(false)
  const [answers, setAnswers] = useState<string[]>([])

  // Initialize interview
  useEffect(() => {
    const role = 'Java Developer' // Would come from interview config
    setQuestions(INTERVIEW_QUESTIONS[role as keyof typeof INTERVIEW_QUESTIONS] || [])
    dispatch(updateStatus('intro'))

    // Greet candidate
    setTimeout(() => {
      speakIntroduction()
    }, 1000)
  }, [interviewId, dispatch])

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          handleEndInterview()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const speakIntroduction = () => {
    const intro = `Welcome to the AI Mock Interview. I'm your interviewer today. Let's start with your self-introduction. Please tell me about yourself, your background, education, and relevant experience. You have about 2 minutes.`
    speechService.speak(intro, () => {
      setInterviewerSpoken(true)
    })
  }

  const askNextQuestion = () => {
    if (currentQuestionIndex < questions.length) {
      const question = questions[currentQuestionIndex]
      const fullQuestion = `Next question: ${question}`
      speechService.speak(fullQuestion, () => {
        setInterviewerSpoken(true)
      })
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      handleEndInterview()
    }
  }

  const handleAnswerSubmit = (answer: string) => {
    console.log('Answer submitted:', answer)
    // Store the answer
    setAnswers([...answers, answer])
    setInterviewerSpoken(false)

    // Ask next question after a brief pause
    setTimeout(() => {
      if (currentQuestionIndex < questions.length) {
        askNextQuestion()
      } else {
        handleEndInterview()
      }
    }, 2000)
  }

  const handleEndInterview = async () => {
    if (!interviewId || isEnding) return
    
    setIsEnding(true)
    try {
      // Call backend API to end interview
      const response = await interviewAPI.endInterview(interviewId)
      
      if (response.data.success) {
        dispatch(endInterview())
        speechService.speak('Thank you for participating in this interview. Your responses have been recorded. You will receive detailed feedback shortly.', () => {
          // Navigate to results page after speech completes
          navigate(`/results/${interviewId}`)
        })
      } else {
        alert(response.data.message || 'Failed to end interview')
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to end interview'
      console.error('Error ending interview:', errorMsg)
      alert(errorMsg)
      setIsEnding(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Mock Interview</h1>
            <p className="text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Time Remaining</p>
            <p className="text-3xl font-bold text-blue-600">{formatTime(timeRemaining)}</p>
          </div>
        </div>
      </div>

      {/* Current Question */}
      {currentQuestionIndex < questions.length && (
        <div className="glass rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Current Question:</h2>
          <p className="text-lg text-gray-700">{questions[currentQuestionIndex]}</p>
        </div>
      )}

      {/* Video Component */}
      <VideoComponent onAnswerSubmit={handleAnswerSubmit} />

      {/* Controls */}
      <div className="flex gap-4 justify-center">
        <button
          onClick={askNextQuestion}
          disabled={!interviwerSpoken}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          Next Question
        </button>
        <button
          onClick={handleEndInterview}
          disabled={isEnding || answers.length < questions.length}
          className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition"
          title={answers.length < questions.length ? `Answer all ${questions.length} questions first` : 'End the interview'}
        >
          {isEnding ? 'Ending...' : 'End Interview'}
        </button>
      </div>
    </div>
  )
}

export default InterviewPage
