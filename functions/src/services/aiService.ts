import { AiMatch, AiRecommendation, ApplicationInput, PositionDoc } from '../types'

const MODEL = 'gemini-2.0-flash'
const recommendations = new Set<AiRecommendation>([
  'shortlist',
  'interview',
  'hold',
  'reject',
])

function cleanPhrases(
  value: unknown,
  minimum: number,
  maximum: number,
): string[] | null {
  if (!Array.isArray(value)) return null

  const phrases = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)

  return phrases.length >= minimum && phrases.length <= maximum
    ? phrases
    : null
}

function sanitizeMatch(value: unknown): AiMatch | null {
  if (!value || typeof value !== 'object') return null

  const result = value as Record<string, unknown>

  const strengths = cleanPhrases(result.strengths, 3, 3)
  const gaps = cleanPhrases(result.gaps, 1, 3)
  const interviewQuestions = cleanPhrases(result.interviewQuestions, 3, 3)
  const reasoning = cleanPhrases(result.reasoning, 1, 6)

  if (
    typeof result.score !== 'number' ||
    !Number.isFinite(result.score) ||
    typeof result.recommendation !== 'string' ||
    !recommendations.has(result.recommendation as AiRecommendation) ||
    typeof result.summary !== 'string' ||
    !result.summary.trim() ||
    !strengths ||
    !gaps ||
    !interviewQuestions ||
    !reasoning
  ) {
    return null
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(result.score))),
    recommendation: result.recommendation as AiRecommendation,
    summary: result.summary.trim(),
    strengths,
    gaps,
    interviewQuestions,
    reasoning,
    analyzedAt: new Date().toISOString(),
    model: MODEL,
  }
}

/** Best-effort, qualifications-only analysis. */
export async function generateAiMatch(
  position: PositionDoc,
  input: ApplicationInput,
): Promise<AiMatch | null> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) return null

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20_000)

  try {
    const prompt = `
Return JSON ONLY.

Schema:
{
  "score": number,
  "recommendation": "shortlist" | "interview" | "hold" | "reject",
  "summary": string,
  "strengths": string[],
  "gaps": string[],
  "interviewQuestions": string[],
  "reasoning": string[]
}

Rules:
- Compare only the supplied job requirements with job-related candidate qualifications.
- Never use, infer, mention, or make decisions from names, age, gender, ethnicity, religion, disability, nationality, marital status, or any protected characteristic.
- score must be an integer between 0 and 100.
- strengths must contain exactly 3 short phrases.
- gaps must contain 1-3 short phrases.
- interviewQuestions must contain exactly 3 questions.
- reasoning must contain 1-6 evidence-based bullet points.
- Never invent facts.

Job:

${JSON.stringify({
  title: position.title,
  level: position.level,
  location: position.location,
  description: position.description,
})}

Candidate:

${JSON.stringify({
  totalExperience: input.totalExperience,
  relevantExperience: input.relevantExperience,
  currentLocation: input.currentLocation,
  relocate: input.relocate,
  highestDegree: input.highestDegree,
  stream: input.stream,
  noticePeriod: input.noticePeriod,
  aboutYourself: input.aboutYourself,
})}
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
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      },
    )

    if (!response.ok) {
      console.error(await response.text())
      return null
    }

   const payload: any = await response.json()

const content =
  payload?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!content) return null

    return sanitizeMatch(JSON.parse(content))
  } catch (error) {
    console.error('Gemini AI match generation failed', error)
    return null
  } finally {
    clearTimeout(timeout)
  }
}