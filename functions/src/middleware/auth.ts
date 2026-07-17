import { Request, Response, NextFunction } from 'express'
import { getAuth, getDb } from '../firebaseAdmin'
import { Role } from '../types'

export interface AuthedRequest extends Request {
  uid?: string
  email?: string
  role?: Role
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' })
  }

  try {
    const auth = getAuth()
    const db = getDb()

    const decoded = await auth.verifyIdToken(token)
    req.uid = decoded.uid
    req.email = decoded.email || ''

    const userDoc = await db.collection('users').doc(decoded.uid).get()
    req.role = (userDoc.exists && (userDoc.data()?.role as Role)) || 'user'

    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' })
  }
}

export function requireRole(...roles: Role[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.role || !roles.includes(req.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' })
    }
    next()
  }
}