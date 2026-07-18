export type Role = 'admin' | 'user'

export interface User {
  uid: string
  firstName: string
  lastName: string
  email: string
  role: Role
  provider: 'password' | 'google' | 'microsoft'
}

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Shortlisted' | 'Rejected'

export type ExperienceLevel = 'Entry' | 'Junior' | 'Mid' | 'Senior'

export interface Position {
  id: string
  title: string
  level: ExperienceLevel
  department: string
  location: string
  salaryMin: number
  salaryMax: number
  description: string
  postedOn: string // ISO date
}

export interface Application {
  id: string
  userId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  positionId: string
  positionTitle: string
  level: ExperienceLevel
  totalExperience: number
  relevantExperience: number
  currentCTC: number
  expectedCTC: number
  noticePeriod: string
  currentLocation: string
  relocate: boolean
  highestDegree: string
  stream: string
  graduationYear: number
  aboutYourself: string
  resumeUrl: string
  resumeFileName: string
  status: ApplicationStatus
  appliedOn: string // ISO date
  aiMatch?: AiMatch | null
}

export type AiRecommendation = 'shortlist' | 'interview' | 'hold' | 'reject'

export interface AiMatch {
  score: number
  recommendation: AiRecommendation
  summary: string
  strengths: string[]
  gaps: string[]
  interviewQuestions: string[]
  reasoning: string[]
  analyzedAt: string
  model: string
}

export type VoiceApplicationField =
  | 'positionId'
  | 'totalExperience'
  | 'relevantExperience'
  | 'currentCTC'
  | 'expectedCTC'
  | 'currentLocation'
  | 'relocate'
  | 'highestDegree'
  | 'stream'
  | 'graduationYear'
  | 'noticePeriod'
  | 'aboutYourself'

export interface VoiceExtractResponse {
  field: VoiceApplicationField | null
  value: string | number | boolean | null
  nextQuestion: string
  done: boolean
}

export const POSITION_DROPDOWN_OPTIONS = [
  'Fresher',
  'Junior React Developer',
  'Junior Node Developer',
  'Junior Full Stack Developer',
  'Senior React Developer',
  'Senior Node Developer',
  'Senior Full Stack Developer',
] as const

export const NOTICE_PERIOD_OPTIONS = ['Immediate', '15 days', '30 days', '60 days', '90 days'] as const

export const DEGREE_OPTIONS = ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'MBA', 'B.Sc', 'M.Sc', 'Other'] as const
