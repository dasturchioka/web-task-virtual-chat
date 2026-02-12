import type { ResponseKey } from '@/types'

export function matchKeyword(transcript: string): ResponseKey | 'goodbye' {
  const text = transcript.toLowerCase()

  if (/\b(goodbye|bye)\b/.test(text)) return 'goodbye'
  if (/\b(hello|hi|hey)\b/.test(text)) return 'greeting_response'
  if (/\b(weather|today)\b/.test(text)) return 'weather'

  return 'general'
}
