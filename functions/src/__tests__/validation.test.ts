import { validateApplicationInput, isValidResumeFile, isValidStatusTransition } from '../utils/validation'
import { ApplicationInput } from '../types'

const validInput: ApplicationInput = {
  firstName: 'Alex',
  lastName: 'Morgan',
  phone: '+1 (555) 248-9901',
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

describe('validateApplicationInput', () => {
  it('accepts a fully valid application', () => {
    const result = validateApplicationInput(validInput)
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('rejects a missing first and last name', () => {
    const result = validateApplicationInput({ ...validInput, firstName: '', lastName: '  ' })
    expect(result.valid).toBe(false)
    expect(result.errors.firstName).toBeDefined()
    expect(result.errors.lastName).toBeDefined()
  })

  it('rejects an invalid phone number', () => {
    const result = validateApplicationInput({ ...validInput, phone: 'abc' })
    expect(result.valid).toBe(false)
    expect(result.errors.phone).toBeDefined()
  })

  it('rejects negative experience and CTC values', () => {
    const result = validateApplicationInput({
      ...validInput,
      totalExperience: -1,
      relevantExperience: -1,
      currentCTC: -5,
      expectedCTC: -5,
    })
    expect(result.valid).toBe(false)
    expect(result.errors.totalExperience).toBeDefined()
    expect(result.errors.relevantExperience).toBeDefined()
    expect(result.errors.currentCTC).toBeDefined()
    expect(result.errors.expectedCTC).toBeDefined()
  })

  it('rejects a missing position selection', () => {
    const result = validateApplicationInput({ ...validInput, positionId: '' })
    expect(result.valid).toBe(false)
    expect(result.errors.positionId).toBeDefined()
  })

  it('rejects an out-of-range graduation year', () => {
    const result = validateApplicationInput({ ...validInput, graduationYear: 1800 })
    expect(result.valid).toBe(false)
    expect(result.errors.graduationYear).toBeDefined()
  })

  it('rejects a too-short "about yourself" paragraph', () => {
    const result = validateApplicationInput({ ...validInput, aboutYourself: 'Hi' })
    expect(result.valid).toBe(false)
    expect(result.errors.aboutYourself).toBeDefined()
  })

  it('requires relocate to be an explicit boolean', () => {
    const result = validateApplicationInput({ ...validInput, relocate: undefined as unknown as boolean })
    expect(result.valid).toBe(false)
    expect(result.errors.relocate).toBeDefined()
  })
})

describe('isValidResumeFile', () => {
  it('accepts a PDF with the correct mime type', () => {
    expect(isValidResumeFile('resume.pdf', 'application/pdf')).toBe(true)
  })

  it('accepts a DOCX with the correct mime type', () => {
    expect(
      isValidResumeFile('resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
    ).toBe(true)
  })

  it('rejects a file with a disallowed extension', () => {
    expect(isValidResumeFile('resume.exe', 'application/octet-stream')).toBe(false)
  })

  it('rejects a mismatched mime type even with an allowed extension', () => {
    expect(isValidResumeFile('resume.pdf', 'image/png')).toBe(false)
  })
})

describe('isValidStatusTransition', () => {
  it('accepts all four documented statuses', () => {
    expect(isValidStatusTransition('Pending')).toBe(true)
    expect(isValidStatusTransition('Under Review')).toBe(true)
    expect(isValidStatusTransition('Shortlisted')).toBe(true)
    expect(isValidStatusTransition('Rejected')).toBe(true)
  })

  it('rejects an unrecognized status', () => {
    expect(isValidStatusTransition('Archived')).toBe(false)
  })
})
