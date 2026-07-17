import { ApplicationInput } from '../types'

export interface ValidationResult {
  valid: boolean
  errors: Record<string, string>
}

const PHONE_REGEX = /^[0-9+\-\s()]{7,}$/

/**
 * Validates a raw application payload before it is written to Firestore.
 * Pure function (no I/O) so it can be unit tested in isolation.
 */
export function validateApplicationInput(body: Partial<ApplicationInput>): ValidationResult {
  const errors: Record<string, string> = {}

  if (!body.firstName || !body.firstName.trim()) errors.firstName = 'First name is required.'
  if (!body.lastName || !body.lastName.trim()) errors.lastName = 'Last name is required.'

  if (!body.phone || !body.phone.trim()) errors.phone = 'Phone number is required.'
  else if (!PHONE_REGEX.test(body.phone)) errors.phone = 'Enter a valid phone number.'

  if (!body.positionId) errors.positionId = 'A position must be selected.'

  if (body.totalExperience === undefined || body.totalExperience === null || Number(body.totalExperience) < 0) {
    errors.totalExperience = 'Total experience must be a non-negative number.'
  }

  if (
    body.relevantExperience === undefined ||
    body.relevantExperience === null ||
    Number(body.relevantExperience) < 0
  ) {
    errors.relevantExperience = 'Relevant experience must be a non-negative number.'
  }

  if (body.currentCTC === undefined || body.currentCTC === null || Number(body.currentCTC) < 0) {
    errors.currentCTC = 'Current CTC must be a non-negative number.'
  }

  if (body.expectedCTC === undefined || body.expectedCTC === null || Number(body.expectedCTC) < 0) {
    errors.expectedCTC = 'Expected CTC must be a non-negative number.'
  }

  if (!body.noticePeriod) errors.noticePeriod = 'Notice period is required.'
  if (!body.currentLocation || !body.currentLocation.trim()) errors.currentLocation = 'Current location is required.'
  if (typeof body.relocate !== 'boolean') errors.relocate = 'Relocation preference is required.'
  if (!body.highestDegree) errors.highestDegree = 'Highest degree is required.'
  if (!body.stream || !body.stream.trim()) errors.stream = 'Stream is required.'

  const currentYear = new Date().getFullYear()
  if (!body.graduationYear || body.graduationYear < 1970 || body.graduationYear > currentYear + 5) {
    errors.graduationYear = 'Enter a valid graduation year.'
  }

  if (!body.aboutYourself || body.aboutYourself.trim().length < 10) {
    errors.aboutYourself = 'Please provide at least a short paragraph about yourself.'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}

const ALLOWED_RESUME_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

const ALLOWED_RESUME_EXTENSIONS = /\.(pdf|doc|docx)$/i

export function isValidResumeFile(originalName: string, mimeType: string): boolean {
  return ALLOWED_RESUME_EXTENSIONS.test(originalName) && ALLOWED_RESUME_MIME_TYPES.has(mimeType)
}

export function isValidStatusTransition(status: string): boolean {
  return ['Pending', 'Under Review', 'Shortlisted', 'Rejected'].includes(status)
}
