# Virtual Video Chat Simulator

A responsive web app that simulates a video conversation with a virtual character. Pre-recorded video responses are triggered by keyword detection from the user's speech using the browser's Web Speech API.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in **Google Chrome** (required for Web Speech API).

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** + **shadcn/ui** for UI components
- **Zustand** for state management (finite state machine)
- **Framer Motion** for UI animations
- **Web Speech API** for speech recognition

## Architecture

```
src/
├── components/
│   ├── VideoPlayer.tsx      # Zero-flash video switching with layered opacity
│   ├── ChatControls.tsx     # Start/End chat buttons
│   ├── MicIndicator.tsx     # Animated pulse feedback while listening
│   └── Transcript.tsx       # Scrollable speech transcript log
├── store/
│   └── useChatStore.ts      # Zustand state machine
├── hooks/
│   ├── useSpeechRecognition.ts  # Web Speech API with session management
│   ├── useSilenceDetection.ts   # 8s silence timeout
│   └── useVideoPreloader.ts     # Preloads all videos on mount
├── lib/
│   ├── keywords.ts          # Regex keyword matching
│   └── videos.ts            # Video path mapping and state-to-video resolution
└── types/
    └── index.ts
```

## Conversation Flow

```
IDLE ──[Start Chat]──> GREETING ──[video ends]──> LISTENING ──[speech]──> RESPONDING
  ^                                                  │    ^                    │
  │                                                  │    └────[video ends]────┘
  │                                          [8s silence]
  │                                                  │
  │                                                PROMPT ──[2nd silence]──> GOODBYE
  │                                                                            │
  └────────────────────────[video ends]────────────────────────────────────────┘
```

## Video Playback Strategy

The core challenge is switching between videos with **zero black flash**:

1. All `<video>` elements are always mounted and stacked with `position: absolute`
2. Inactive videos use `opacity: 0` (not `display: none`) so the browser keeps frames decoded
3. On transition, the new video starts playing behind the current one
4. Only after the `playing` event confirms the first frame is rendered does opacity swap
5. The old video remains visible underneath as a safety net during the switch
6. CSS `transition-opacity` handles the crossfade
7. Audio is managed per-video: only the active video is unmuted

## Keyword Detection

| Keyword | Response |
|---------|----------|
| "hello", "hi", "hey" | Greeting response video |
| "weather", "today" | Weather response video |
| "goodbye", "bye" | Goodbye video, ends conversation |
| Anything else | General response video |

## Stretch Goals Implemented

- **Silence detection**: 8s no speech triggers "Are you still there?" prompt; second silence auto-ends the conversation
- **Visual mic feedback**: Animated pulsing rings while listening
- **Text transcript**: Timestamped log of user utterances
- **Framer Motion animations**: UI entrance animations and state indicator transitions

## Video Assets

Place MP4 files in `public/videos/`:

| File | Loops | Description |
|------|-------|-------------|
| `idle.mp4` | Yes | Character waiting before chat starts |
| `greeting.mp4` | No | Character greets user |
| `listening.mp4` | Yes | Character attentively listening |
| `general_response.mp4` | No | Generic response |
| `weather.mp4` | No | Weather topic response |
| `fallback.mp4` | No | "I didn't catch that" |
| `prompt.mp4` | No | "Are you still there?" |
| `goodbye.mp4` | No | Character waves goodbye |

## Browser Support

- **Google Chrome** (recommended): Full support including Web Speech API
- **Microsoft Edge**: Full support
- **Brave/Chromium**: Speech recognition will fail (no Google speech backend)
- **Firefox/Safari**: Web Speech API not supported; error message shown

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
