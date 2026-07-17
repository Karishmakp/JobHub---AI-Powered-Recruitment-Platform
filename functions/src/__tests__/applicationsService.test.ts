// Mock the Firebase Admin SDK wrapper before importing anything that uses it,
// so these tests never touch a real Firestore/Storage instance.
const mockSet = jest.fn()
const mockUpdate = jest.fn()
const mockGet = jest.fn()
const mockLimit = jest.fn()
const mockWhere = jest.fn()
const mockOrderBy = jest.fn()
const mockDoc = jest.fn()
const mockCollection = jest.fn()
const mockFileSave = jest.fn()
const mockBucketFile = jest.fn()

jest.mock('../firebaseAdmin', () => ({
  db: { collection: (...args: any[]) => mockCollection(...args) },
  bucket: { file: (...args: any[]) => mockBucketFile(...args), name: 'test-bucket' },
}))

import {
  createApplication,
  hasAppliedToPosition,
  DuplicateApplicationError,
  PositionNotFoundError,
  uploadResume,
} from '../services/applicationsService'
import * as positionsService from '../services/positionsService'

const samplePosition = {
  id: 'pos-1',
  title: 'Junior React Developer',
  level: 'Junior' as const,
  department: 'Engineering',
  location: 'Remote',
  salaryMin: 80000,
  salaryMax: 95000,
  description: 'desc',
  postedOn: '2026-06-01',
}

const sampleInput = {
  firstName: 'Alex',
  lastName: 'Morgan',
  phone: '+1 555 000 0000',
  positionId: 'pos-1',
  totalExperience: 2,
  relevantExperience: 1,
  currentCTC: 8,
  expectedCTC: 12,
  noticePeriod: '30 days',
  currentLocation: 'Pune, MH',
  relocate: true,
  highestDegree: 'B.Tech',
  stream: 'Computer Science',
  graduationYear: 2023,
  aboutYourself: 'A frontend developer passionate about building accessible UIs.',
}

function chainableQuery(emptyResult: boolean) {
  const snapshot = { empty: emptyResult, docs: emptyResult ? [] : [{ id: 'app-1', data: () => ({}) }] }
  const query: any = {
    where: () => query,
    orderBy: () => query,
    limit: () => query,
    get: async () => snapshot,
  }
  return query
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('hasAppliedToPosition', () => {
  it('returns false when no matching application exists', async () => {
    mockCollection.mockReturnValue(chainableQuery(true))
    const result = await hasAppliedToPosition('user-1', 'pos-1')
    expect(result).toBe(false)
  })

  it('returns true when a matching application exists', async () => {
    mockCollection.mockReturnValue(chainableQuery(false))
    const result = await hasAppliedToPosition('user-1', 'pos-1')
    expect(result).toBe(true)
  })
})

describe('createApplication', () => {
  it('throws PositionNotFoundError when the position does not exist', async () => {
    jest.spyOn(positionsService, 'getPosition').mockResolvedValue(null)
    await expect(
      createApplication('user-1', 'user@email.com', sampleInput, { url: 'https://x', fileName: 'r.pdf' }),
    ).rejects.toThrow(PositionNotFoundError)
  })

  it('throws DuplicateApplicationError when the user already applied', async () => {
    jest.spyOn(positionsService, 'getPosition').mockResolvedValue(samplePosition)
    // hasAppliedToPosition -> collection().where().where().limit().get() -> not empty
    mockCollection.mockReturnValue(chainableQuery(false))

    await expect(
      createApplication('user-1', 'user@email.com', sampleInput, { url: 'https://x', fileName: 'r.pdf' }),
    ).rejects.toThrow(DuplicateApplicationError)
  })

  it('writes a new application document when validation passes', async () => {
    jest.spyOn(positionsService, 'getPosition').mockResolvedValue(samplePosition)

    let call = 0
    mockCollection.mockImplementation(() => {
      call += 1
      if (call === 1) {
        // hasAppliedToPosition check — no existing application
        return chainableQuery(true)
      }
      // db.collection('applications').doc() -> { id, set }
      return {
        doc: () => ({ id: 'new-app-id', set: mockSet }),
      }
    })

    const result = await createApplication('user-1', 'user@email.com', sampleInput, {
      url: 'https://example.com/resume.pdf',
      fileName: 'resume.pdf',
    })

    expect(mockSet).toHaveBeenCalledTimes(1)
    expect(result.status).toBe('Pending')
    expect(result.positionTitle).toBe('Junior React Developer')
    expect(result.resumeUrl).toBe('https://example.com/resume.pdf')
  })
})

describe('uploadResume', () => {
  it('saves the buffer to storage and returns a download URL containing the file token', async () => {
    mockBucketFile.mockReturnValue({ save: mockFileSave })
    mockFileSave.mockResolvedValue(undefined)

    const url = await uploadResume({
      userId: 'user-1',
      originalName: 'resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('fake-pdf-content'),
    })

    expect(mockFileSave).toHaveBeenCalledTimes(1)
    expect(url).toContain('resume.pdf')
    expect(url).toContain('alt=media')
    expect(url).toContain('token=')
  })
})
