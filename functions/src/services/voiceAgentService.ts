import { PositionDoc, VoiceApplicationField, VoiceExtractResponse } from '../types'

const fields: Array<{ field: VoiceApplicationField; question: string }> = [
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

function isMissing(value: unknown) {
  return value === undefined || value === null || value === ''
}

function fallback(formState: Record<string, unknown>, prefix = 'I did not catch that.') : VoiceExtractResponse {
  const next = fields.find(({ field }) => isMissing(formState[field]))
  return {
    field: null,
    value: null,
    nextQuestion: next ? `${prefix} ${next.question}` : 'I have the details I need. Should I submit this?',
    done: !next,
  }
}

/** Extract one application field without allowing AI failures to affect the application flow. */
export async function extractNextField(
  transcript: string,
  formState: Record<string, unknown>,
  openPositions: PositionDoc[],
): Promise<VoiceExtractResponse> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return fallback(formState)

  const missingFields = fields.filter(({ field }) => isMissing(formState[field]))
  if (!missingFields.length) {
    return { field: null, value: null, nextQuestion: 'I have the details I need. Should I submit this?', done: true }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20_000)
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You extract a spoken job application answer. Return ONLY JSON with field, value, nextQuestion, done.\nAllowed fields: ${missingFields.map((item) => item.field).join(', ')}.\nUse number values for experience, CTC and graduationYear; boolean for relocate. Match positionId only to one of these real open positions: ${JSON.stringify(openPositions.map((position) => ({ id: position.id, title: position.title })))}. Never invent a position. Preserve concise but complete answers. Set field and value to null if the transcript does not clearly answer an allowed field. Ask the next missing-field question. Set done true only when all allowed application fields are now complete.`,
          },
          { role: 'user', content: JSON.stringify({ transcript, formState }) },
        ],
      }),
    })
    if (!response.ok) throw new Error(`OpenAI returned ${response.status}`)
    const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
    const content = payload.choices?.[0]?.message?.content
    if (!content) throw new Error('OpenAI returned no content')
    const parsed = JSON.parse(content) as Partial<VoiceExtractResponse>
    const field = parsed.field && missingFields.some((item) => item.field === parsed.field) ? parsed.field : null
    const value = field ? parsed.value ?? null : null
    if (field === 'positionId' && !openPositions.some((position) => position.id === value)) throw new Error('Invalid position')
    const updatedState = field && value !== null ? { ...formState, [field]: value } : formState
    const next = fields.find((item) => isMissing(updatedState[item.field]))
    return {
      field,
      value: typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? value : null,
      nextQuestion: typeof parsed.nextQuestion === 'string' && parsed.nextQuestion.trim() ? parsed.nextQuestion : fallback(updatedState).nextQuestion,
      // The server, not the model, decides when the conversation is complete.
      done: !next,
    }
  } catch (error) {
    console.error('Voice extraction failed', error)
    return fallback(formState)
  } finally {
    clearTimeout(timeout)
  }
}
