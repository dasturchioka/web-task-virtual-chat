import { motion } from 'framer-motion'
import { Mic, MicOff } from 'lucide-react'

interface MicIndicatorProps {
  isListening: boolean
  isRecognitionActive: boolean
  interimTranscript: string
}

export function MicIndicator({ isListening, isRecognitionActive, interimTranscript }: MicIndicatorProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        {isListening && (
          <>
            <motion.div
              className="absolute h-12 w-12 rounded-full bg-green-500/20"
              animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
            />
            <motion.div
              className="absolute h-12 w-12 rounded-full bg-green-500/20"
              animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeOut',
                delay: 0.5,
              }}
            />
          </>
        )}

        <motion.div
          animate={
            isListening
              ? { scale: [1, 1.1, 1], transition: { duration: 0.8, repeat: Infinity } }
              : { scale: 1 }
          }
          className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full ${
            isListening ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
          }`}
        >
          {isListening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
        </motion.div>
      </div>

      {isListening && !isRecognitionActive && (
        <p className="text-xs text-yellow-500">
          Connecting to speech service...
        </p>
      )}

      {interimTranscript && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-muted-foreground italic"
        >
          {interimTranscript}...
        </motion.p>
      )}
    </div>
  )
}
