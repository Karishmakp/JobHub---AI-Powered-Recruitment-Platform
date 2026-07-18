import { PositionDoc, VoiceApplicationField, VoiceExtractResponse } from '../types'

const MODEL = 'gemini-2.5-flash'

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

function fallback(
  formState: Record<string, unknown>,
  prefix = 'I did not catch that.',
): VoiceExtractResponse {
  const next = fields.find(({ field }) => isMissing(formState[field]))

  return {
    field: null,
    value: null,
    nextQuestion: next
      ? `${prefix} ${next.question}`
      : 'I have the details I need. Should I submit this?',
    done: !next,
  }
}

/** Extract one application field using Gemini AI. */
export async function extractNextField(
  transcript: string,
  formState: Record<string, unknown>,
  openPositions: PositionDoc[],
): Promise<VoiceExtractResponse> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) return fallback(formState)

  const missingFields = fields.filter(({ field }) => isMissing(formState[field]))

  if (!missingFields.length) {
    return {
      field: null,
      value: null,
      nextQuestion: 'I have the details I need. Should I submit this?',
      done: true,
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)

  try {
    const prompt = `
You extract one spoken job application answer.

Return ONLY valid JSON.

Schema:

{
  "field": string | null,
  "value": any,
  "nextQuestion": string,
  "done": boolean
}

Rules:

- Allowed fields:
${missingFields.map((x) => x.field).join(', ')}

- Use number values for:
  totalExperience
  relevantExperience
  currentCTC
  expectedCTC
  graduationYear

- relocate must be boolean.

- Match positionId ONLY from these positions:

${JSON.stringify(
  openPositions.map((p) => ({
    id: p.id,
    title: p.title,
  })),
)}

- Never invent a position.

- If transcript does not answer an allowed field:
field = null
value = null

- Ask the next missing question.

Transcript:

${transcript}

Current Form State:

${JSON.stringify(formState)}
`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        }),
      },
    )

    if (!response.ok) {
      throw new Error(await response.text())
    }

    const payload: any = await response.json()

    const content =
     payload?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!content) {
      throw new Error('Gemini returned no content')
    }

    const parsed = JSON.parse(content) as Partial<VoiceExtractResponse>

    const field =
      parsed.field &&
      missingFields.some((item) => item.field === parsed.field)
        ? parsed.field
        : null

    const value = field ? parsed.value ?? null : null

    if (
      field === 'positionId' &&
      !openPositions.some((position) => position.id === value)
    ) {
      throw new Error('Invalid position')
    }

    const updatedState =
      field && value !== null
        ? {
            ...formState,
            [field]: value,
          }
        : formState

    const next = fields.find((item) => isMissing(updatedState[item.field]))

    return {
      field,
      value:
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
          ? value
          : null,
      nextQuestion:
        typeof parsed.nextQuestion === 'string' &&
        parsed.nextQuestion.trim()
          ? parsed.nextQuestion
          : fallback(updatedState).nextQuestion,
      done: !next,
    }
  } catch (error) {
    console.error('Gemini voice extraction failed', error)
    return fallback(formState)
  } finally {
    clearTimeout(timeout)
  }
}