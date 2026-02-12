import { motion } from 'framer-motion'
import { Phone, PhoneOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useChatStore } from '@/store/useChatStore'

export function ChatControls() {
  const state = useChatStore((s) => s.state)
  const startChat = useChatStore((s) => s.startChat)
  const reset = useChatStore((s) => s.reset)

  const isIdle = state === 'idle'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-center"
    >
      {isIdle ? (
        <Button
          size="lg"
          onClick={startChat}
          className="gap-2"
        >
          <Phone className="h-4 w-4" />
          Start Chat
        </Button>
      ) : (
        <Button
          size="lg"
          variant="destructive"
          onClick={reset}
          className="gap-2"
        >
          <PhoneOff className="h-4 w-4" />
          End Chat
        </Button>
      )}
    </motion.div>
  )
}
