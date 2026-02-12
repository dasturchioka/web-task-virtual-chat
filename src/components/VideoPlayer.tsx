import { useEffect, useRef, useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { useChatStore } from '@/store/useChatStore'
import { VIDEO_PATHS, LOOPING_VIDEOS, getVideoForState } from '@/lib/videos'
import type { VideoKey } from '@/types'

const ALL_VIDEO_KEYS = Object.keys(VIDEO_PATHS) as VideoKey[]

export function VideoPlayer() {
  const state = useChatStore((s) => s.state)
  const currentResponse = useChatStore((s) => s.currentResponse)
  const onGreetingEnd = useChatStore((s) => s.onGreetingEnd)
  const onResponseEnd = useChatStore((s) => s.onResponseEnd)
  const onPromptEnd = useChatStore((s) => s.onPromptEnd)
  const onGoodbyeEnd = useChatStore((s) => s.onGoodbyeEnd)

  const videoRefs = useRef<Map<VideoKey, HTMLVideoElement>>(new Map())
  const targetVideoKey = getVideoForState(state, currentResponse)
  const [visibleVideoKey, setVisibleVideoKey] = useState<VideoKey>(targetVideoKey)
  const prevTargetRef = useRef<VideoKey | null>(null)

  const setVideoRef = useCallback((key: VideoKey, el: HTMLVideoElement | null) => {
    if (el) {
      videoRefs.current.set(key, el)
    } else {
      videoRefs.current.delete(key)
    }
  }, [])

  const handleVideoEnd = useCallback(
    (key: VideoKey) => {
      if (key !== targetVideoKey) return

      switch (state) {
        case 'greeting':
          onGreetingEnd()
          break
        case 'responding':
          onResponseEnd()
          break
        case 'prompt':
          onPromptEnd()
          break
        case 'goodbye':
          onGoodbyeEnd()
          break
      }
    },
    [state, targetVideoKey, onGreetingEnd, onResponseEnd, onPromptEnd, onGoodbyeEnd],
  )

  const handleVideoError = useCallback(
    (key: VideoKey) => {
      if (key === targetVideoKey && !LOOPING_VIDEOS.has(key)) {
        handleVideoEnd(key)
      }
    },
    [targetVideoKey, handleVideoEnd],
  )

  useEffect(() => {
    if (targetVideoKey === prevTargetRef.current) return
    prevTargetRef.current = targetVideoKey

    const nextVideo = videoRefs.current.get(targetVideoKey)
    if (!nextVideo) {
      setVisibleVideoKey(targetVideoKey)
      return
    }

    nextVideo.currentTime = 0
    nextVideo.muted = false

    const onPlaying = () => {
      nextVideo.removeEventListener('playing', onPlaying)
      setVisibleVideoKey(targetVideoKey)

      videoRefs.current.forEach((video, key) => {
        if (key === targetVideoKey) return
        video.muted = true
        if (!LOOPING_VIDEOS.has(key)) {
          video.pause()
          video.currentTime = 0
        }
      })
    }

    nextVideo.addEventListener('playing', onPlaying)

    nextVideo.play().catch(() => {
      nextVideo.removeEventListener('playing', onPlaying)
      setVisibleVideoKey(targetVideoKey)
      if (!LOOPING_VIDEOS.has(targetVideoKey)) {
        handleVideoEnd(targetVideoKey)
      }
    })

    return () => {
      nextVideo.removeEventListener('playing', onPlaying)
    }
  }, [targetVideoKey, handleVideoEnd])

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
      {ALL_VIDEO_KEYS.map((key) => {
        const isVisible = key === visibleVideoKey

        return (
          <video
            key={key}
            ref={(el) => setVideoRef(key, el)}
            src={VIDEO_PATHS[key]}
            preload="auto"
            loop={LOOPING_VIDEOS.has(key)}
            muted
            playsInline
            onEnded={() => handleVideoEnd(key)}
            onError={() => handleVideoError(key)}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
            style={{
              opacity: isVisible ? 1 : 0,
              zIndex: isVisible ? 10 : 0,
            }}
          />
        )
      })}

      <div className="absolute top-3 right-3 z-20">
        <StateIndicator state={state} />
      </div>
    </div>
  )
}

function StateIndicator({ state }: { state: string }) {
  const labels: Record<string, { text: string; color: string }> = {
    idle: { text: 'Idle', color: 'bg-muted text-muted-foreground' },
    greeting: { text: 'Greeting', color: 'bg-primary text-primary-foreground' },
    listening: { text: 'Listening', color: 'bg-green-500 text-white' },
    responding: { text: 'Responding', color: 'bg-blue-500 text-white' },
    prompt: { text: 'Waiting...', color: 'bg-yellow-500 text-black' },
    goodbye: { text: 'Goodbye', color: 'bg-rose-500 text-white' },
  }

  const info = labels[state] ?? labels.idle

  return (
    <motion.span
      key={state}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${info.color}`}
    >
      {info.text}
    </motion.span>
  )
}
