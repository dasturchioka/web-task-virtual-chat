import { useEffect, useState } from 'react'
import { VIDEO_PATHS } from '@/lib/videos'
import type { VideoKey } from '@/types'

export function useVideoPreloader() {
  const [readyVideos, setReadyVideos] = useState<Set<VideoKey>>(new Set())
  const allKeys = Object.keys(VIDEO_PATHS) as VideoKey[]

  useEffect(() => {
    allKeys.forEach((key) => {
      const video = document.createElement('video')
      video.preload = 'auto'
      video.src = VIDEO_PATHS[key]

      const handleReady = () => {
        setReadyVideos((prev) => {
          const next = new Set(prev)
          next.add(key)
          return next
        })
      }

      video.addEventListener('canplaythrough', handleReady, { once: true })
      video.load()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const allReady = readyVideos.size === allKeys.length
  const criticalReady =
    readyVideos.has('idle') && readyVideos.has('greeting') && readyVideos.has('listening')

  return { readyVideos, allReady, criticalReady }
}
