import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Volume2 } from 'lucide-react'
import { voiceExtractField } from '../data/store'
import { Position, VoiceApplicationField } from '../types'

interface RecognitionEvent extends Event {
  results: {
    length: number
    [index: number]: { isFinal: boolean; [index: number]: { transcript: string } }
  }
}
interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  onresult: ((event: RecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
}
type RecognitionConstructor = new () => SpeechRecognitionLike

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor
    webkitSpeechRecognition?: RecognitionConstructor
  }
}

const questions: Array<{ field: VoiceApplicationField; question: string }> = [
  { field: 'positionId', question: 'Which open position would you like to apply for?' },
  { field: 'totalExperience', question: 'How many years of total work experience do you have?' },
  { field: 'relevantExperience', question: 'How many years of relevant experience do you have?' },
  { field: 'currentCTC', question: 'What is your current CTC in LPA?' },
  { field: 'expectedCTC', question: 'What is your expected CTC in LPA?' },
  { field: 'noticePeriod', question: 'What is your notice period?' },
  { field: 'currentLocation', question: 'What is your current location?' },
  { field: 'relocate', question: 'Would you be comfortable relocating to Pune?' },
  { field: 'highestDegree', question: 'What is your highest degree?' },
  { field: 'stream', question: 'What was your stream or area of study?' },
  { field: 'graduationYear', question: 'What year did you graduate?' },
  { field: 'aboutYourself', question: 'Please tell me briefly about yourself and why you are a good fit.' },
]

function firstQuestion(formState: Record<string, unknown>) {
  return questions.find(({ field }) => formState[field] === '' || formState[field] === undefined)?.question
}

export default function VoiceAgent({
  formState,
  positions,
  onFieldExtracted,
}: {
  formState: Record<string, unknown>
  positions: Position[]
  onFieldExtracted: (field: VoiceApplicationField, value: string | number | boolean) => void
}) {
  const [supported, setSupported] = useState(false)
  const [active, setActive] = useState(false)
  const [caption, setCaption] = useState('')
  const [mode, setMode] = useState<'idle' | 'speaking' | 'listening' | 'processing'>('idle')
  const recognition = useRef<SpeechRecognitionLike | null>(null)
  const activeRef = useRef(false)
  const stateRef = useRef(formState)

  useEffect(() => { stateRef.current = formState }, [formState])
  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    setSupported(Boolean(Recognition && 'speechSynthesis' in window))
    return () => {
      activeRef.current = false
      recognition.current?.stop()
      window.speechSynthesis?.cancel()
    }
  }, [])

  function stop() {
    activeRef.current = false
    setActive(false)
    setMode('idle')
    setCaption('')
    recognition.current?.stop()
    window.speechSynthesis.cancel()
  }

  function listen() {
    if (!activeRef.current) return
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return stop()
    const instance = new Recognition()
    recognition.current = instance
    instance.continuous = false
    instance.interimResults = true
    instance.lang = 'en-IN'
    instance.onresult = async (event) => {
      let interim = ''
      let finalTranscript = ''
      for (let index = event.results.length - 1; index >= 0; index -= 1) {
        const result = event.results[index]
        if (result.isFinal) finalTranscript += result[0].transcript
        else interim += result[0].transcript
      }
      setCaption(finalTranscript || interim)
      if (!finalTranscript) return
      instance.stop()
      setMode('processing')
      try {
        const result = await voiceExtractField(finalTranscript, stateRef.current, positions)
        if (!activeRef.current) return
        if (result.field && result.value !== null) onFieldExtracted(result.field, result.value)
        const nextState = result.field && result.value !== null ? { ...stateRef.current, [result.field]: result.value } : stateRef.current
        if (result.done) {
          const summary = `I have collected your application details. ${buildSummary(nextState)} Should I submit this?`
          speak(summary, false)
        } else {
          speak(result.nextQuestion || firstQuestion(nextState) || 'Please tell me more about yourself.', true)
        }
      } catch {
        if (activeRef.current) speak('I could not process that. Please repeat your answer.', true)
      }
    }
    instance.onerror = () => activeRef.current && speak('I could not hear that. Please try again.', true)
    instance.start()
    setMode('listening')
  }

  function speak(text: string, continueListening: boolean) {
    if (!activeRef.current) return
    window.speechSynthesis.cancel()
    setCaption('')
    setMode('speaking')
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.onend = () => continueListening && activeRef.current && listen()
    utterance.onerror = () => continueListening && activeRef.current && listen()
    window.speechSynthesis.speak(utterance)
  }

  function start() {
    activeRef.current = true
    setActive(true)
    speak(firstQuestion(stateRef.current) || 'I have the details I need. Should I submit this?', true)
  }

  if (!supported) return null
  return (
    <section className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-gray-900"><Volume2 size={16} className="text-brand-600" /> Fill by voice</p>
          <p className="mt-0.5 text-xs text-gray-500">Answer aloud and we’ll fill the same form for you.</p>
        </div>
        <button type="button" onClick={active ? stop : start} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm ${active ? 'bg-gray-800 text-white' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
          {active ? <MicOff size={16} /> : <Mic size={16} />}{active ? 'Stop voice' : 'Start voice'}
        </button>
      </div>
      {active && <div className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-sm text-gray-600" aria-live="polite"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-brand-500 animate-pulse" />{mode === 'speaking' ? 'Agent is speaking…' : mode === 'listening' ? (caption ? `Listening: “${caption}”` : 'Listening…') : 'Processing your answer…'}</div>}
    </section>
  )
}

function buildSummary(state: Record<string, unknown>) {
  const values = questions.filter(({ field }) => state[field] !== '' && state[field] !== undefined).map(({ field }) => `${field.replace(/([A-Z])/g, ' $1')}: ${state[field]}`)
  return values.length ? `Here is a short summary: ${values.join(', ')}.` : ''
}
