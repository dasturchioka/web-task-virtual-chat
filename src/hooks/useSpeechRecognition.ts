import { useCallback, useEffect, useRef, useState } from 'react'

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent {
  error: string
  message?: string
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance
    webkitSpeechRecognition: new () => SpeechRecognitionInstance
  }
}

function getSpeechRecognition(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

let sessionId = 0

export function useSpeechRecognition(onResult: (transcript: string) => void) {
  const [isListening, setIsListening] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const shouldListenRef = useRef(false)
  const currentSessionRef = useRef(0)
  const retryCountRef = useRef(0)
  const onResultRef = useRef(onResult)
  onResultRef.current = onResult

  const MAX_RETRIES = 3
  const RETRY_DELAY_MS = 1000

  const isSupported = getSpeechRecognition() !== null

  const createAndStart = useCallback((SpeechRecognitionClass: new () => SpeechRecognitionInstance, mySession: number) => {
    if (!shouldListenRef.current || mySession !== currentSessionRef.current) return

    const recognition = new SpeechRecognitionClass()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      if (mySession !== currentSessionRef.current) {
        recognition.abort()
        return
      }
      setIsListening(true)
      retryCountRef.current = 0
      setError(null)
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      if (mySession !== currentSessionRef.current) return

      let final = ''
      let interim = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result) {
          const transcript = result[0]?.transcript ?? ''
          if (result.isFinal) {
            final += transcript
          } else {
            interim += transcript
          }
        }
      }

      setInterimTranscript(interim)

      if (final) {
        setInterimTranscript('')
        onResultRef.current(final.trim())
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (mySession !== currentSessionRef.current) return

      if (event.error === 'no-speech' || event.error === 'aborted') {
        return
      }

      if (event.error === 'not-allowed') {
        setError('Microphone access was denied. Please allow microphone permissions.')
        shouldListenRef.current = false
        return
      }

      if (event.error === 'network') {
        if (retryCountRef.current < MAX_RETRIES && shouldListenRef.current) {
          retryCountRef.current++
          return
        }
        setError('Speech recognition requires an internet connection. Please use Google Chrome.')
        shouldListenRef.current = false
        return
      }

      setError(`Speech recognition error: ${event.error}`)
    }

    recognition.onend = () => {
      if (mySession !== currentSessionRef.current) return

      if (shouldListenRef.current) {
        const delay = retryCountRef.current > 0 ? RETRY_DELAY_MS : 100
        setTimeout(() => {
          createAndStart(SpeechRecognitionClass, mySession)
        }, delay)
      } else {
        setIsListening(false)
      }
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch {
      if (mySession === currentSessionRef.current) {
        setError('Failed to start speech recognition.')
      }
    }
  }, [])

  const start = useCallback(() => {
    const SpeechRecognitionClass = getSpeechRecognition()
    if (!SpeechRecognitionClass) {
      setError('Speech recognition is not supported in this browser. Please use Chrome or Edge.')
      return
    }

    const mySession = ++sessionId
    currentSessionRef.current = mySession
    shouldListenRef.current = true
    retryCountRef.current = 0
    setError(null)

    if (recognitionRef.current) {
      recognitionRef.current.abort()
      recognitionRef.current = null
    }

    createAndStart(SpeechRecognitionClass, mySession)
  }, [createAndStart])

  const stop = useCallback(() => {
    shouldListenRef.current = false
    currentSessionRef.current = ++sessionId
    setInterimTranscript('')
    if (recognitionRef.current) {
      recognitionRef.current.abort()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  useEffect(() => {
    return () => {
      shouldListenRef.current = false
      currentSessionRef.current = ++sessionId
      if (recognitionRef.current) {
        recognitionRef.current.abort()
        recognitionRef.current = null
      }
    }
  }, [])

  return { start, stop, isListening, isSupported, error, interimTranscript }
}
