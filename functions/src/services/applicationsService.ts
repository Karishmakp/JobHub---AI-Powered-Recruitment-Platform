import { getDb } from '../firebaseAdmin'
import { AiMatch, ApplicationDoc, ApplicationInput, ApplicationStatus } from '../types'
import { getPosition } from './positionsService'
import { generateAiMatch } from './aiService'

const APPLICATIONS_COLLECTION = 'applications'

export class DuplicateApplicationError extends Error {
  constructor() {
    super('You have already applied to this position.')
    this.name = 'DuplicateApplicationError'
  }
}

export class PositionNotFoundError extends Error {
  constructor() {
    super('The requested position could not be found.')
    this.name = 'PositionNotFoundError'
  }
}

export async function listAllApplications(): Promise<ApplicationDoc[]> {
  const db = getDb()
  const snapshot = await db.collection(APPLICATIONS_COLLECTION).orderBy('appliedOn', 'desc').get()
  return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ApplicationDoc, 'id'>) }))
}

export async function listApplicationsForUser(userId: string): Promise<ApplicationDoc[]> {
  const db = getDb()
  const snapshot = await db
    .collection(APPLICATIONS_COLLECTION)
    .where('userId', '==', userId)
    .orderBy('appliedOn', 'desc')
    .get()
  return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<ApplicationDoc, 'id'>) }))
}

export async function hasAppliedToPosition(userId: string, positionId: string): Promise<boolean> {
  const db = getDb()
  const snapshot = await db
    .collection(APPLICATIONS_COLLECTION)
    .where('userId', '==', userId)
    .where('positionId', '==', positionId)
    .limit(1)
    .get()
  return !snapshot.empty
}

/**
 * Instead of uploading to Firebase Storage (requires Blaze plan),
 * we embed the resume directly as a base64 data URI on the application doc.
 * Kept as its own function/name so the route code doesn't need to change.
 */
export async function uploadResume(params: {
  userId: string
  originalName: string
  mimeType: string
  buffer: Buffer
}): Promise<string> {
  const { mimeType, buffer } = params
  const base64 = buffer.toString('base64')
  return `data:${mimeType};base64,${base64}`
}

export async function createApplication(
  userId: string,
  email: string,
  input: ApplicationInput,
  resume: { url: string; fileName: string },
): Promise<ApplicationDoc> {
  const db = getDb()
  const position = await getPosition(input.positionId)
  if (!position) throw new PositionNotFoundError()

  const alreadyApplied = await hasAppliedToPosition(userId, input.positionId)
  if (alreadyApplied) throw new DuplicateApplicationError()

  let aiMatch: AiMatch | null = null
  try {
    aiMatch = await generateAiMatch(position, input)
  } catch (error) {
    // Defensive guard: AI scoring is advisory and must never block application creation.
    console.error('AI match generation unexpectedly failed', error)
  }

  const docRef = db.collection(APPLICATIONS_COLLECTION).doc()
  const newApplication: ApplicationDoc = {
    id: docRef.id,
    userId,
    email,
    ...input,
    positionTitle: position.title,
    level: position.level,
    resumeUrl: resume.url,
    resumeFileName: resume.fileName,
    status: 'Pending',
    appliedOn: new Date().toISOString().slice(0, 10),
    aiMatch,
  }

  await docRef.set(newApplication)
  return newApplication
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
  const db = getDb()
  await db.collection(APPLICATIONS_COLLECTION).doc(id).update({ status })
}

export async function reanalyzeApplication(id: string): Promise<ApplicationDoc> {
  const db = getDb()
  const doc = await db.collection(APPLICATIONS_COLLECTION).doc(id).get()
  if (!doc.exists) throw new Error('Application not found.')
  const application = { id: doc.id, ...(doc.data() as Omit<ApplicationDoc, 'id'>) }
  const position = await getPosition(application.positionId)
  if (!position) throw new PositionNotFoundError()

  const aiMatch = await generateAiMatch(position, application)
  await doc.ref.update({ aiMatch })
  return { ...application, aiMatch }
}
