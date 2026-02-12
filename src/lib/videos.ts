import type { ChatState, ResponseKey, VideoKey } from '@/types'

export const VIDEO_PATHS: Record<VideoKey, string> = {
  idle: '/videos/idle.mp4',
  greeting: '/videos/greeting.mp4',
  listening: '/videos/listening.mp4',
  greeting_response: '/videos/general_response.mp4',
  weather: '/videos/weather.mp4',
  general: '/videos/general_response.mp4',
  fallback: '/videos/fallback.mp4',
  prompt: '/videos/prompt.mp4',
  goodbye: '/videos/goodbye.mp4',
}

export const LOOPING_VIDEOS: Set<VideoKey> = new Set(['idle', 'listening'])

export function getVideoForState(state: ChatState, responseKey?: ResponseKey): VideoKey {
  switch (state) {
    case 'idle':
      return 'idle'
    case 'greeting':
      return 'greeting'
    case 'listening':
      return 'listening'
    case 'responding':
      return responseKey ?? 'general'
    case 'prompt':
      return 'prompt'
    case 'goodbye':
      return 'goodbye'
  }
}
