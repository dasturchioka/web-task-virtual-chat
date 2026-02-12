export type ChatState =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'responding'
  | 'prompt'
  | 'goodbye'

export type ResponseKey = 'greeting_response' | 'weather' | 'general' | 'fallback'

export type VideoKey =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'greeting_response'
  | 'weather'
  | 'general'
  | 'fallback'
  | 'prompt'
  | 'goodbye'

export interface TranscriptEntry {
  text: string
  timestamp: Date
}
