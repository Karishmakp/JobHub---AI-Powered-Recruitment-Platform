import { Response, Router } from 'express'
import { requireAuth, AuthedRequest } from '../middleware/auth'
import { extractNextField } from '../services/voiceAgentService'
import { listPositions } from '../services/positionsService'

const router = Router()

router.post('/extract', requireAuth, async (req: AuthedRequest, res: Response) => {
  const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript : ''
  const formState = req.body?.formState && typeof req.body.formState === 'object' ? req.body.formState : {}
  try {
    const result = await extractNextField(transcript, formState, await listPositions())
    res.json(result)
  } catch (error) {
    // listPositions can fail independently of AI; keep the voice UI usable.
    console.error('Voice extraction route failed', error)
    res.json({ field: null, value: null, nextQuestion: 'Please repeat your answer.', done: false })
  }
})

export default router
