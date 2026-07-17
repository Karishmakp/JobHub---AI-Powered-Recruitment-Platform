# Task: Add a voice-guided application agent + admin audio briefings

Read `AGENTS.md` first for stack, layout, and conventions. Follow the existing pattern in
`functions/src/services/aiService.ts` for all AI calls (OpenAI gpt-4o-mini, `response_format:
json_object`, ~20s timeout, never throws — always degrades gracefully instead of blocking the
user). This task adds two features on top of the existing AI Match Score feature.

---

## Feature 1: Voice-guided application assistant (candidate side)

**Goal:** a candidate can fill out the existing application by speaking instead of typing. An AI
agent asks questions aloud, the candidate answers aloud, answers get transcribed and mapped into
the correct form field live on screen, and at the end the agent reads back a summary before
submit. This is **additive, not a replacement** — the existing typed form must keep working
exactly as it does today, for everyone, always.

### Frontend

- New `src/components/VoiceAgent.tsx`:
  - Uses the browser Web Speech API only — no new paid service. STT via
    `window.SpeechRecognition || window.webkitSpeechRecognition`, TTS via
    `window.speechSynthesis`.
  - Feature-detect on mount. If `SpeechRecognition` isn't available (Safari/Firefox), hide all
    voice UI completely — don't show a broken button. The typed form must be unaffected either way.
  - Conversation loop:
    1. Agent speaks the next unanswered question (`speechSynthesis.speak()`).
    2. Mic listens (`continuous: false`, `interimResults: true` so the user sees a live
       "listening…" caption of what's being heard).
    3. On final transcript, send it + the current form state to the new backend endpoint below.
    4. Backend returns `{ field, value, nextQuestion, done }`. Update that field in form state,
       then speak `nextQuestion` — or, if `done`, speak back a short summary of everything
       collected and ask "Should I submit this?".
    5. The candidate can stop voice mode anytime and finish by typing — same form state, no
       separate voice-only data path.
  - Visual: mic toggle button, live caption of what's being heard, a subtle indicator when the
    agent is speaking vs. listening. Match the existing Tailwind style (rounded-2xl, shadow-sm,
    see `src/components/Card.tsx`).
  - Wire into `src/pages/user/ApplicationForm.tsx` as a "Fill by voice" toggle alongside the
    existing manual form; both write to the same form state.
- Add `voiceExtractField(transcript, formState, positions)` to `src/data/store.ts`, calling the
  new backend route, following the existing fetch/auth-header pattern in that file.

### Backend

- New `functions/src/services/voiceAgentService.ts`:
  - `extractNextField(transcript, formState, openPositions)` — calls OpenAI. System prompt: given
    the `ApplicationInput` schema (see `functions/src/types.ts` for the exact field list —
    positionId, totalExperience, relevantExperience, currentLocation, relocate, highestDegree,
    stream, graduationYear, noticePeriod, aboutYourself), the fields still missing from
    `formState`, and the latest transcript: identify which field(s) the transcript answers,
    extract a clean value matching each field's expected type, and return the next spoken
    question — or `done: true` once all required fields are filled. For `positionId`, match the
    candidate's spoken position name against the real list of open position titles passed in;
    never invent a position that isn't in that list.
  - On any OpenAI failure, return a safe fallback asking the candidate to repeat their answer —
    never throw, never leave the frontend hanging.
- New route `POST /voice/extract` (new `functions/src/routes/voice.ts`, or added to
  `applications.ts` if that's cleaner) — `requireAuth` only, no role restriction. Register it in
  `functions/src/app.ts` next to the existing routers.
- This endpoint only returns structured JSON to help the frontend fill the form. No new Firestore
  writes here — the application itself is still created through the existing `POST /applications`
  once the candidate hits submit.

---

## Feature 2: Audio briefing for admin (HR side)

**Goal:** a "🔊 Listen" control in the admin Applications table (`src/pages/admin/Applications.tsx`)
and its detail modal that reads the AI match summary aloud, so HR can listen instead of read.

- Purely frontend, no new backend call — reuse the `application.aiMatch.summary` / `strengths` /
  `gaps` fields that already exist from the AI Match Score feature.
- Add a small helper (e.g. `src/lib/speech.ts`) that composes one spoken paragraph from those
  fields and calls `window.speechSynthesis.speak()`, with a stop/pause toggle.
- Gracefully hide/disable the control if `speechSynthesis` isn't supported, or if `aiMatch` is
  missing (reuse the existing "Analyze" empty-state pattern already in that file).
- Place it next to the existing AI Match score badge, and inside the score detail modal.

---

## Constraints (don't skip these)

- No new paid API calls beyond what AI Match already uses. Web Speech API (STT + TTS) is
  browser-native and free — the only new billed call is the field-extraction OpenAI request.
- The existing typed form must remain fully functional at all times. Voice is strictly additive —
  if anything about the voice flow fails, the candidate can just keep typing.
- Match the error-handling philosophy already in `aiService.ts`: AI/network failures degrade
  gracefully and never crash or block the user.
- Reuse existing types where possible; only add a new shared type if genuinely needed (e.g. the
  extract-field response shape), and keep frontend/backend types in sync per `AGENTS.md`.
- When done, run `npm run build` (repo root) and `cd functions && npm run build` — both must
  type-check clean.
