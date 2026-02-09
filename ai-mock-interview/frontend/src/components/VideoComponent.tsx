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

  const getStatusColor = () => {
    switch (faceStatus) {
      case 'error': return 'border-red-500 bg-red-50'
      case 'warning': return 'border-yellow-500 bg-yellow-50'
      default: return 'border-green-500 bg-green-50'
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 glass rounded-lg p-6">
      {/* Alerts Panel */}
      {alerts.length > 0 && (
        <div className="w-full max-w-2xl space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded-lg flex items-center gap-2 ${
                alert.type === 'error'
                  ? 'bg-red-100 border-2 border-red-500 text-red-800 animate-pulse'
                  : alert.type === 'warning'
                  ? 'bg-yellow-100 border-2 border-yellow-500 text-yellow-800'
                  : 'bg-green-100 border-2 border-green-500 text-green-800'
              }`}
            >
              {alert.type === 'error' ? (
                <XCircle className="w-5 h-5 flex-shrink-0" />
              ) : alert.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              ) : (
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span className="font-medium">{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Status Bar */}
      <div className={`w-full max-w-2xl p-3 rounded-lg border-2 flex items-center gap-3 ${getStatusColor()}`}>
        {faceStatus === 'error' ? (
          <XCircle className="w-5 h-5 text-red-500" />
        ) : faceStatus === 'warning' ? (
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
        ) : (
          <CheckCircle className="w-5 h-5 text-green-500" />
        )}
        <span className="font-medium">{statusMessage}</span>
      </div>

      {/* Video Feed */}
      <div className={`relative w-full max-w-2xl aspect-video bg-gray-900 rounded-lg overflow-hidden border-4 ${
        faceStatus === 'error' ? 'border-red-500 shadow-lg shadow-red-500/50' : 
        faceStatus === 'warning' ? 'border-yellow-500' : 'border-green-500'
      }`}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />
        
        {/* Hidden canvas for face detection */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Camera loading overlay */}
        {!streamReady && (
          <div className="absolute inset-0 bg-gray-900 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4" />
            <p className="text-white text-lg">{statusMessage}</p>
          </div>
        )}

        {!videoEnabled && streamReady && (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <VideoOff className="w-16 h-16 text-gray-400" />
          </div>
        )}

        {/* Recording Indicator */}
        {isRecording && (
          <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
            <span className="font-bold">REC {formatTime(timer)}</span>
          </div>
        )}

        {/* Face Status Indicator */}
        <div className={`absolute top-4 left-4 px-3 py-2 rounded-full flex items-center gap-2 ${
          faceStatus === 'error' ? 'bg-red-600 text-white' : 
          faceStatus === 'warning' ? 'bg-yellow-500 text-black' : 
          'bg-green-600 text-white'
        }`}>
          {faceStatus === 'error' ? (
            <>
              <XCircle className="w-4 h-4" />
              <span className="text-sm font-bold">ALERT</span>
            </>
          ) : faceStatus === 'warning' ? (
            <>
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-bold">WARNING</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-bold">OK</span>
            </>
          )}
        </div>

        {/* Malpractice Warning Overlay */}
        {faceStatus === 'error' && (
          <div className="absolute inset-0 border-8 border-red-500 animate-pulse pointer-events-none">
            <div className="absolute bottom-0 left-0 right-0 bg-red-600 text-white text-center py-2 font-bold">
              ⚠️ MALPRACTICE DETECTED - This will be recorded
            </div>
          </div>
        )}
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div className="w-full max-w-2xl bg-white rounded-lg p-4 min-h-20 border border-gray-200">
          <p className="text-gray-700">
            <strong>Your Answer:</strong> {transcript}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-4 justify-center w-full">
        <button
          onClick={handleToggleRecording}
          disabled={!streamReady}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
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
              ? 'bg-gray-500 hover:bg-gray-600 text-white'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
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
            !videoEnabled
              ? 'bg-gray-500 hover:bg-gray-600 text-white'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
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
          className="w-full max-w-2xl bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-all"
        >
          Submit Answer
        </button>
      )}

      {/* Professional Guidelines */}
      <div className="w-full max-w-2xl mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-bold text-blue-800 mb-2">Professional Interview Guidelines:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>✓ Keep your face clearly visible in the camera frame</li>
          <li>✓ Maintain eye contact with the camera</li>
          <li>✓ Ensure proper lighting on your face</li>
          <li>✓ Stay alone in the room - no other faces allowed</li>
          <li>✓ Avoid looking away or using external resources</li>
        </ul>
      </div>
    </div>
  )
}

export default VideoComponent
