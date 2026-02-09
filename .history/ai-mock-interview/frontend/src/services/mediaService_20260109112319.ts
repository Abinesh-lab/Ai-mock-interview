// Video and Audio Capture Services

export class MediaService {
  private mediaStream: MediaStream | null = null
  private mediaRecorder: MediaRecorder | null = null
  private audioChunks: Blob[] = []

  // Get user media (video + audio)
  async getMediaStream(
    constraints: MediaStreamConstraints = {
      video: { width: 1280, height: 720 },
      audio: true,
    }
  ): Promise<MediaStream> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints)
      return this.mediaStream
    } catch (error) {
      throw new Error(`Failed to access media devices: ${error}`)
    }
  }

  // Stop media stream
  stopMediaStream() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop())
      this.mediaStream = null
    }
  }

  // Start recording
  startRecording(): Promise<MediaRecorder> {
    return new Promise((resolve, reject) => {
      if (!this.mediaStream) {
        reject(new Error('No media stream available'))
        return
      }

      try {
        this.audioChunks = []
        const mimeType = this.getSupportedMimeType()
        this.mediaRecorder = new MediaRecorder(this.mediaStream, {
          mimeType,
        })

        this.mediaRecorder.ondataavailable = (event) => {
          this.audioChunks.push(event.data)
        }

        this.mediaRecorder.start()
        resolve(this.mediaRecorder)
      } catch (error) {
        reject(error)
      }
    })
  }

  // Stop recording and get blob
  async stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No recording in progress'))
        return
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm',
        })
        resolve(audioBlob)
      }

      this.mediaRecorder.stop()
    })
  }

  // Get supported MIME type
  private getSupportedMimeType(): string {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/wav',
      'audio/ogg',
    ]

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type
      }
    }

    return 'audio/wav'
  }

  // Get audio context for analysis
  getAudioContext(): AudioContext {
    return new (window.AudioContext || (window as any).webkitAudioContext)()
  }

  // Create audio analyser
  createAnalyser(stream: MediaStream): AnalyserNode {
    const audioContext = this.getAudioContext()
    const analyser = audioContext.createAnalyser()
    const source = audioContext.createMediaStreamSource(stream)
    source.connect(analyser)
    return analyser
  }
}

export default new MediaService()
