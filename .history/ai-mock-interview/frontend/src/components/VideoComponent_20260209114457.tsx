import React, { useEffect, useRef, useState, useCallback } from 'react'
import mediaService from '../services/mediaService'
import speechService from '../services/speechService'
import {
  toggleRecording,
  toggleMute,
  toggleVideo,
  setAudioLevel,
  addAnswer,
} from '../store/slices/interviewSlice'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { Mic, MicOff, Video, VideoOff, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

interface VideoComponentProps {
  onAnswerSubmit?: (answer: string) => void
}

interface Alert {
  id: string
  type: 'warning' | 'error' | 'success'
  message: string
  timestamp: number
}

function VideoComponent({ onAnswerSubmit }: VideoComponentProps) {
  const dispatch = useAppDispatch()
  const { isRecording, isMuted, videoEnabled } = useAppSelector(
    (state) => state.interview
  )
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [transcript, setTranscript] = useState('')
  const [timer, setTimer] = useState(0)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [streamReady, setStreamReady] = useState(false)
  const [faceStatus, setFaceStatus] = useState<'ok' | 'warning' | 'error'>('ok')
  const [statusMessage, setStatusMessage] = useState('Initializing camera...')
  const detectionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastAlertTimeRef = useRef<{ [key: string]: number }>({})

  // Add alert with debouncing
  const addAlert = useCallback((type: Alert['type'], message: string, key: string) => {
    const now = Date.now()
    if (lastAlertTimeRef.current[key] && now - lastAlertTimeRef.current[key] < 3000) {
      return
    }
    lastAlertTimeRef.current[key] = now

    const alert: Alert = { id: `${key}-${now}`, type, message, timestamp: now }
    setAlerts(prev => [...prev.slice(-4), alert])

    setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== alert.id))
    }, 5000)
  }, [])

  // Initialize media
  useEffect(() => {
    let mounted = true

    const initializeMedia = async () => {
      try {
        setStatusMessage('Requesting camera access...')
        const stream = await mediaService.getMediaStream({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: true,
        })
        
        if (!mounted) return

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            if (videoRef.current && mounted) {
              videoRef.current.play().then(() => {
                setStreamReady(true)
                setStatusMessage('Camera ready')
                addAlert('success', 'Camera initialized successfully', 'camera-init')
              }).catch(err => {
                console.error('Video play error:', err)
                setStatusMessage('Failed to play video')
              })
            }
          }
        }
      } catch (error) {
        console.error('Failed to access media:', error)
        setStatusMessage('Camera access denied. Please allow camera access.')
        addAlert('error', 'Camera access denied. Please allow camera and microphone access.', 'camera-denied')
      }
    }

    initializeMedia()

    return () => {
      mounted = false
      mediaService.stopMediaStream()
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
      }
    }
  }, [addAlert])

  // Face detection and malpractice monitoring
  useEffect(() => {
    if (!streamReady || !videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480

    const detectFace = () => {
      if (!video.videoWidth || !video.videoHeight) {
        return { faceDetected: false, faceCount: 0, lookingAway: false }
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      
      let skinPixels = 0, totalPixels = 0
      let sumX = 0, sumY = 0
      let minX = canvas.width, maxX = 0, minY = canvas.height, maxY = 0
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2

      for (let y = 0; y < canvas.height; y += 4) {
        for (let x = 0; x < canvas.width; x += 4) {
          const i = (y * canvas.width + x) * 4
          const r = data[i], g = data[i + 1], b = data[i + 2]
          
          const isSkinTone = (
            r > 60 && g > 40 && b > 20 && r > g && r > b &&
            Math.abs(r - g) > 15 && r - b > 15 && r - b < 170
          )
          
          if (isSkinTone) {
            skinPixels++
            sumX += x; sumY += y
            minX = Math.min(minX, x); maxX = Math.max(maxX, x)
            minY = Math.min(minY, y); maxY = Math.max(maxY, y)
          }
          totalPixels++
        }
      }

      const skinRatio = skinPixels / totalPixels
      const faceDetected = skinRatio > 0.02 && skinRatio < 0.5
      
      let lookingAway = false
      let faceCount = faceDetected ? 1 : 0

      if (faceDetected && skinPixels > 0) {
        const avgX = sumX / skinPixels
        const avgY = sumY / skinPixels
        const deviationX = Math.abs(avgX - centerX) / (canvas.width / 2)
        const deviationY = Math.abs(avgY - centerY) / (canvas.height / 2)
        lookingAway = deviationX > 0.5 || deviationY > 0.6

        if ((maxX - minX) > canvas.width * 0.6) faceCount = 2
      }

      return { faceDetected, faceCount, lookingAway }
    }

    detectionIntervalRef.current = setInterval(() => {
      const result = detectFace()

      if (!result.faceDetected) {
        setFaceStatus('error')
        setStatusMessage('No face detected - Please stay in frame')
        addAlert('error', '⚠️ MALPRACTICE ALERT: No face detected! Please ensure your face is visible.', 'no-face')
      } else if (result.faceCount > 1) {
        setFaceStatus('error')
        setStatusMessage('Multiple faces detected!')
        addAlert('error', '🚨 MALPRACTICE ALERT: Multiple faces detected! Only the candidate should be visible.', 'multiple-faces')
      } else if (result.lookingAway) {
        setFaceStatus('warning')
        setStatusMessage('Looking away from screen')
        addAlert('warning', '⚠️ Warning: Please look at the camera. Looking away may be flagged as malpractice.', 'looking-away')
      } else {
        setFaceStatus('ok')
        setStatusMessage('Face detected - Looking professional')
      }
    }, 500)

    return () => {
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current)
    }
  }, [streamReady, addAlert])

  // Handle recording
  useEffect(() => {
    if (isRecording) {
      startRecording()
    } else {
      stopRecording()
    }
  }, [isRecording])

  const startRecording = async () => {
    try {
      await mediaService.startRecording()
      setTimer(0)
      setTranscript('')
      speechService.startListening(
        (text, isFinal) => {
          setTranscript(text)
          if (isFinal && onAnswerSubmit) {
            // Auto-submit on final result
            onAnswerSubmit(text)
          }
        },
        (error) => console.error(error)
      )
    } catch (error) {
      console.error('Failed to start recording:', error)
    }
  }

  const stopRecording = async () => {
    try {
      await mediaService.stopRecording()
      speechService.stopListening()
    } catch (error) {
      console.error('Failed to stop recording:', error)
    }
  }

  // Timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (isRecording) {
      interval = setInterval(() => setTimer((t) => t + 1), 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const handleToggleRecording = () => {
    dispatch(toggleRecording(!isRecording))
  }

  const handleToggleMute = () => {
    dispatch(toggleMute())
  }

  const handleToggleVideo = () => {
    dispatch(toggleVideo())
  }

  const handleSubmitAnswer = () => {
    if (transcript.trim()) {
      dispatch(
        addAnswer({
          questionId: `q-${Date.now()}`,
          text: transcript,
          timestamp: Date.now(),
        })
      )
      if (onAnswerSubmit) {
        onAnswerSubmit(transcript)
      }
      setTranscript('')
      dispatch(toggleRecording(false))
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 glass rounded-lg p-6">
      {/* Video Feed */}
      <div className="relative w-full max-w-2xl aspect-video bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full"
          style={{ transform: 'scaleX(-1)' }}
        />
        {!videoEnabled && (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <VideoOff className="w-12 h-12 text-gray-400" />
          </div>
        )}

        {/* Recording Indicator */}
        {isRecording && (
          <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            Recording - {formatTime(timer)}
          </div>
        )}
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div className="w-full bg-white rounded-lg p-4 min-h-20">
          <p className="text-gray-700">
            <strong>You:</strong> {transcript}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-4 justify-center w-full">
        <button
          onClick={handleToggleRecording}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {isRecording ? (
            <>
              <MicOff className="w-5 h-5" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" />
              Start Recording
            </>
          )}
        </button>

        <button
          onClick={handleToggleMute}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
            isMuted
              ? 'bg-gray-400 hover:bg-gray-500 text-white'
              : 'bg-gray-300 hover:bg-gray-400 text-gray-800'
          }`}
        >
          {isMuted ? (
            <MicOff className="w-5 h-5" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>

        <button
          onClick={handleToggleVideo}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
            videoEnabled
              ? 'bg-gray-300 hover:bg-gray-400 text-gray-800'
              : 'bg-gray-400 hover:bg-gray-500 text-white'
          }`}
        >
          {videoEnabled ? (
            <Video className="w-5 h-5" />
          ) : (
            <VideoOff className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Submit Button */}
      {transcript.trim() && (
        <button
          onClick={handleSubmitAnswer}
          className="w-full bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-all"
        >
          Submit Answer
        </button>
      )}
    </div>
  )
}

export default VideoComponent
