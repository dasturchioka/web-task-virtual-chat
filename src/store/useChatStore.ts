import { create } from 'zustand'
import type { ChatState, ResponseKey, TranscriptEntry } from '@/types'
import { matchKeyword } from '@/lib/keywords'

interface ChatStore {
  state: ChatState
  silenceCount: number
  transcript: TranscriptEntry[]
  currentResponse: ResponseKey

  startChat: () => void
  onGreetingEnd: () => void
  onSpeechResult: (text: string) => void
  onResponseEnd: () => void
  onSilenceTimeout: () => void
  onPromptEnd: () => void
  onGoodbyeEnd: () => void
  reset: () => void
}

export const useChatStore = create<ChatStore>((set, get) => ({
  state: 'idle',
  silenceCount: 0,
  transcript: [],
  currentResponse: 'general',

  startChat: () => {
    set({ state: 'greeting', silenceCount: 0, transcript: [] })
  },

  onGreetingEnd: () => {
    set({ state: 'listening' })
  },

  onSpeechResult: (text: string) => {
    const result = matchKeyword(text)
    const entry: TranscriptEntry = { text, timestamp: new Date() }

    if (result === 'goodbye') {
      set((s) => ({
        state: 'goodbye',
        transcript: [...s.transcript, entry],
        silenceCount: 0,
      }))
    } else {
      set((s) => ({
        state: 'responding',
        currentResponse: result,
        transcript: [...s.transcript, entry],
        silenceCount: 0,
      }))
    }
  },

  onResponseEnd: () => {
    set({ state: 'listening' })
  },

  onSilenceTimeout: () => {
    const { silenceCount } = get()
    if (silenceCount >= 1) {
      set({ state: 'goodbye', silenceCount: 0 })
    } else {
      set({ state: 'prompt', silenceCount: silenceCount + 1 })
    }
  },

  onPromptEnd: () => {
    set({ state: 'listening' })
  },

  onGoodbyeEnd: () => {
    set({ state: 'idle', silenceCount: 0 })
  },

  reset: () => {
    set({ state: 'idle', silenceCount: 0, transcript: [], currentResponse: 'general' })
  },
}))
