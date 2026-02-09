// Speech-to-Text and Text-to-Speech Services

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
}

export class SpeechService {
  private recognition: any
  private synthesis: SpeechSynthesis
  private isListening: boolean = false

  constructor() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    this.recognition = new SpeechRecognition()
    this.synthesis = window.speechSynthesis

    // Configure recognition
    this.recognition.continuous = true
    this.recognition.interimResults = true
    this.recognition.lang = 'en-US'
  }

  // Start listening for speech
  startListening(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void
  ) {
    if (this.isListening) return

    let transcript = ''

    this.recognition.onstart = () => {
      this.isListening = true
    }

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      transcript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptSegment = event.results[i][0].transcript

        if (event.results[i].isFinal) {
          transcript += transcriptSegment + ' '
        } else {
          transcript += transcriptSegment
        }
      }

      onResult(transcript, event.results[event.results.length - 1].isFinal)
    }

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      onError(`Speech recognition error: ${event.error}`)
    }

    this.recognition.onend = () => {
      this.isListening = false
    }

    this.recognition.start()
  }

  // Stop listening
  stopListening() {
    this.recognition.stop()
    this.isListening = false
  }

  // Text-to-Speech
  speak(text: string, onComplete?: () => void) {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1
    utterance.pitch = 1
    utterance.volume = 1

    utterance.onend = () => {
      if (onComplete) onComplete()
    }

    this.synthesis.speak(utterance)
  }

  // Cancel speech
  cancelSpeech() {
    this.synthesis.cancel()
  }

  // Check if browser supports speech recognition
  isSupported(): boolean {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    return !!SpeechRecognition
  }

  // Check if browser supports speech synthesis
  isSynthesisSupported(): boolean {
    return !!window.speechSynthesis
  }
}

export default new SpeechService()
