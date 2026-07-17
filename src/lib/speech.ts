import { AiMatch } from '../types'

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function matchBriefing(match: AiMatch) {
  const strengths = match.strengths?.length ? ` Key strengths: ${match.strengths.join(', ')}.` : ''
  const gaps = match.gaps?.length ? ` Areas to explore: ${match.gaps.join(', ')}.` : ''
  return `${match.summary || 'No written match summary is available.'}${strengths}${gaps}`
}

export function speakMatchBriefing(match: AiMatch) {
  if (!speechSupported()) return
  const speech = window.speechSynthesis
  if (speech.paused) {
    speech.resume()
    return
  }
  if (speech.speaking) {
    speech.pause()
    return
  }
  speech.speak(new SpeechSynthesisUtterance(matchBriefing(match)))
}
