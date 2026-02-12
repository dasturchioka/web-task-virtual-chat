import { useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { VideoPlayer } from '@/components/VideoPlayer'
import { ChatControls } from '@/components/ChatControls'
import { MicIndicator } from '@/components/MicIndicator'
import { Transcript } from '@/components/Transcript'
import { useChatStore } from '@/store/useChatStore'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { useSilenceDetection } from '@/hooks/useSilenceDetection'
import { useVideoPreloader } from '@/hooks/useVideoPreloader'

function App() {
  const state = useChatStore((s) => s.state)
  const onSpeechResult = useChatStore((s) => s.onSpeechResult)

  const handleSpeechResult = useCallback(
    (transcript: string) => {
      onSpeechResult(transcript)
    },
    [onSpeechResult],
  )

  const {
    start: startListening,
    stop: stopListening,
    isListening,
    isSupported,
    error: speechError,
    interimTranscript,
  } = useSpeechRecognition(handleSpeechResult)

  const { criticalReady } = useVideoPreloader()
  useSilenceDetection()

  useEffect(() => {
    if (state === 'listening') {
      startListening()
    } else {
      stopListening()
    }
  }, [state, startListening, stopListening])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Virtual Chat</h1>
          <p className="text-sm text-muted-foreground">
            Talk with your virtual anime companion
          </p>
        </div>

        <Card>
          <CardContent className="space-y-4 p-4">
            <VideoPlayer />

            {!isSupported && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Speech recognition is not supported in this browser. Please use Chrome or Edge.
                </AlertDescription>
              </Alert>
            )}

            {speechError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{speechError}</AlertDescription>
              </Alert>
            )}

            {!criticalReady && state === 'idle' && (
              <p className="text-center text-sm text-muted-foreground">
                Loading videos...
              </p>
            )}

            {state !== 'idle' && (
              <MicIndicator
                isListening={state === 'listening'}
                isRecognitionActive={isListening}
                interimTranscript={interimTranscript}
              />
            )}

            <ChatControls />

            <Transcript />
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

export default App
