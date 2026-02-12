import { useEffect, useRef } from 'react'
import { useChatStore } from '@/store/useChatStore'

const SILENCE_TIMEOUT_MS = 8000

export function useSilenceDetection() {
  const state = useChatStore((s) => s.state)
  const onSilenceTimeout = useChatStore((s) => s.onSilenceTimeout)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (state === 'listening') {
      timerRef.current = setTimeout(() => {
        onSilenceTimeout()
      }, SILENCE_TIMEOUT_MS)
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [state, onSilenceTimeout])
}
