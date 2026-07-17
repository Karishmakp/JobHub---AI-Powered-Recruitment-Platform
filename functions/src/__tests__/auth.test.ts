const mockVerifyIdToken = jest.fn()
const mockDocGet = jest.fn()

jest.mock('../firebaseAdmin', () => ({
  auth: { verifyIdToken: (...args: any[]) => mockVerifyIdToken(...args) },
  db: { collection: () => ({ doc: () => ({ get: mockDocGet }) }) },
}))

import { requireAuth, requireRole, AuthedRequest } from '../middleware/auth'
import { Response } from 'express'

function mockRes() {
  const res: Partial<Response> = {}
  res.status = jest.fn().mockReturnValue(res)
  res.json = jest.fn().mockReturnValue(res)
  return res as Response
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('requireAuth', () => {
  it('rejects requests with no Authorization header', async () => {
    const req = { headers: {} } as AuthedRequest
    const res = mockRes()
    const next = jest.fn()

    await requireAuth(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects an invalid token', async () => {
    mockVerifyIdToken.mockRejectedValue(new Error('bad token'))
    const req = { headers: { authorization: 'Bearer bad-token' } } as AuthedRequest
    const res = mockRes()
    const next = jest.fn()

    await requireAuth(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('attaches uid, email, and role for a valid admin token', async () => {
    mockVerifyIdToken.mockResolvedValue({ uid: 'admin-uid', email: 'admin@co.com' })
    mockDocGet.mockResolvedValue({ exists: true, data: () => ({ role: 'admin' }) })

    const req = { headers: { authorization: 'Bearer good-token' } } as AuthedRequest
    const res = mockRes()
    const next = jest.fn()

    await requireAuth(req, res, next)

    expect(req.uid).toBe('admin-uid')
    expect(req.role).toBe('admin')
    expect(next).toHaveBeenCalled()
  })

  it('defaults role to "user" when the users/{uid} doc has no role field', async () => {
    mockVerifyIdToken.mockResolvedValue({ uid: 'user-uid', email: 'user@email.com' })
    mockDocGet.mockResolvedValue({ exists: false, data: () => undefined })

    const req = { headers: { authorization: 'Bearer good-token' } } as AuthedRequest
    const res = mockRes()
    const next = jest.fn()

    await requireAuth(req, res, next)

    expect(req.role).toBe('user')
    expect(next).toHaveBeenCalled()
  })
})

describe('requireRole', () => {
  it('allows a request whose role is in the allowed list', () => {
    const req = { role: 'admin' } as AuthedRequest
    const res = mockRes()
    const next = jest.fn()

    requireRole('admin')(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })

  it('blocks a "user" role from an admin-only route', () => {
    const req = { role: 'user' } as AuthedRequest
    const res = mockRes()
    const next = jest.fn()

    requireRole('admin')(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })
})
