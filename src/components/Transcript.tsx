import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useChatStore } from '@/store/useChatStore'

export function Transcript() {
  const transcript = useChatStore((s) => s.transcript)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript.length])

  if (transcript.length === 0) return null

  return (
    <div className="w-full">
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">Transcript</h3>
      <ScrollArea className="h-40 w-full rounded-md border bg-muted/30 p-3">
        <div className="space-y-2">
          {transcript.map((entry, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <span className="shrink-0 text-xs text-muted-foreground">
                {entry.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
              <span className="text-sm">You said: &ldquo;{entry.text}&rdquo;</span>
            </motion.div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
    </div>
  )
}
