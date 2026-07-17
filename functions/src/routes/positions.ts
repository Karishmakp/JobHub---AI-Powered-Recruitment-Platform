import { Router, Request, Response } from 'express'
import { listPositions, getPosition } from '../services/positionsService'
import { requireAuth } from '../middleware/auth'

const router = Router()

// GET /positions — list all open positions
router.get('/', requireAuth, async (_req: Request, res: Response) => {
  try {
    const positions = await listPositions()
    res.json({ positions })
  } catch (err) {
    console.error('Failed to list positions', err)
    res.status(500).json({ error: 'Could not load positions.' })
  }
})

// GET /positions/:id — fetch a single position
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const position = await getPosition(req.params.id)
    if (!position) return res.status(404).json({ error: 'Position not found.' })
    res.json({ position })
  } catch (err) {
    console.error('Failed to fetch position', err)
    res.status(500).json({ error: 'Could not load the position.' })
  }
})

export default router
