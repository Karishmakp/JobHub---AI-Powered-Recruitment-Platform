import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { User as UserIcon, Briefcase, FileText, Upload } from 'lucide-react'
import { fetchPositionById, fetchPositions, submitApplication } from '../../data/store'
import VoiceAgent from '../../components/VoiceAgent'
import { useAuth } from '../../context/AuthContext'
import {
  DEGREE_OPTIONS,
  NOTICE_PERIOD_OPTIONS,
  POSITION_DROPDOWN_OPTIONS,
  Position,
  VoiceApplicationField,
} from '../../types'

interface FormState {
  firstName: string
  lastName: string
  phone: string
  linkedin: string
  positionApplyingFor: string
  totalExperience: string
  relevantExperience: string
  currentCTC: string
  expectedCTC: string
  noticePeriod: string
  currentLocation: string
  relocate: 'yes' | 'no' | ''
  highestDegree: string
  stream: string
  graduationYear: string
  aboutYourself: string
  resume: File | null
}

const initialState: FormState = {
  firstName: '',
  lastName: '',
  phone: '',
  linkedin: '',
  positionApplyingFor: '',
  totalExperience: '',
  relevantExperience: '',
  currentCTC: '',
  expectedCTC: '',
  noticePeriod: '',
  currentLocation: '',
  relocate: '',
  highestDegree: '',
  stream: '',
  graduationYear: '',
  aboutYourself: '',
  resume: null,
}

export default function ApplicationForm() {
  const { positionId } = useParams<{ positionId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [position, setPosition] = useState<Position | null>(null)
  const [openPositions, setOpenPositions] = useState<Position[]>([])
  const [form, setForm] = useState<FormState>(initialState)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchPositions().then(setOpenPositions).catch(() => setOpenPositions([]))
    if (!positionId) return
    fetchPositionById(positionId).then((p) => {
      if (p) {
        setPosition(p)
        setForm((f) => ({ ...f, positionApplyingFor: mapPositionToDropdown(p.title) }))
      }
    })
    if (user) {
      setForm((f) => ({ ...f, firstName: user.firstName, lastName: user.lastName }))
    }
  }, [positionId, user])

  const voiceFormState: Record<string, unknown> = {
    positionId: position?.id || '',
    totalExperience: form.totalExperience,
    relevantExperience: form.relevantExperience,
    currentCTC: form.currentCTC,
    expectedCTC: form.expectedCTC,
    noticePeriod: form.noticePeriod,
    currentLocation: form.currentLocation,
    relocate: form.relocate === '' ? '' : form.relocate === 'yes',
    highestDegree: form.highestDegree,
    stream: form.stream,
    graduationYear: form.graduationYear,
    aboutYourself: form.aboutYourself,
  }

  function applyVoiceField(field: VoiceApplicationField, value: string | number | boolean) {
    if (field === 'positionId') {
      const selected = openPositions.find((item) => item.id === value)
      if (selected) {
        setPosition(selected)
        update('positionApplyingFor', mapPositionToDropdown(selected.title))
      }
      return
    }
    const keyMap: Partial<Record<VoiceApplicationField, keyof FormState>> = {
      totalExperience: 'totalExperience', relevantExperience: 'relevantExperience', currentCTC: 'currentCTC', expectedCTC: 'expectedCTC',
      noticePeriod: 'noticePeriod', currentLocation: 'currentLocation', highestDegree: 'highestDegree', stream: 'stream',
      graduationYear: 'graduationYear', aboutYourself: 'aboutYourself',
    }
    if (field === 'relocate') update('relocate', value ? 'yes' : 'no')
    else if (keyMap[field]) update(keyMap[field]!, String(value) as never)
  }

  function mapPositionToDropdown(title: string): string {
    const match = POSITION_DROPDOWN_OPTIONS.find((opt) => title.toLowerCase().includes(opt.split(' ')[0].toLowerCase()))
    return match || POSITION_DROPDOWN_OPTIONS[0]
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.firstName.trim()) next.firstName = 'First name is required.'
    if (!form.lastName.trim()) next.lastName = 'Last name is required.'
    if (!form.phone.trim()) next.phone = 'Phone number is required.'
    else if (!/^[0-9+\-\s()]{7,}$/.test(form.phone)) next.phone = 'Enter a valid phone number.'
    if (!form.positionApplyingFor) next.positionApplyingFor = 'Please select a position.'
    if (form.totalExperience === '' || Number(form.totalExperience) < 0)
      next.totalExperience = 'Enter total experience in years.'
    if (form.relevantExperience === '' || Number(form.relevantExperience) < 0)
      next.relevantExperience = 'Enter relevant experience in years.'
    if (form.currentCTC === '' || Number(form.currentCTC) < 0) next.currentCTC = 'Enter current CTC.'
    if (form.expectedCTC === '' || Number(form.expectedCTC) < 0) next.expectedCTC = 'Enter expected CTC.'
    if (!form.noticePeriod) next.noticePeriod = 'Please select a notice period.'
    if (!form.currentLocation.trim()) next.currentLocation = 'Current location is required.'
    if (!form.relocate) next.relocate = 'Please indicate your relocation preference.'
    if (!form.highestDegree) next.highestDegree = 'Please select your highest degree.'
    if (!form.stream.trim()) next.stream = 'Stream is required.'
    if (!form.graduationYear || Number(form.graduationYear) < 1970 || Number(form.graduationYear) > 2030)
      next.graduationYear = 'Enter a valid graduation year.'
    if (!form.aboutYourself.trim() || form.aboutYourself.trim().length < 10)
      next.aboutYourself = 'Please write at least a short paragraph.'
    if (!form.resume) next.resume = 'Please upload your resume (PDF or DOC).'
    else if (!/\.(pdf|doc|docx)$/i.test(form.resume.name)) next.resume = 'Only PDF or DOC files are accepted.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate() || !user || !position) return
    setSubmitting(true)
    try {
      await submitApplication(
        {
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          positionId: position.id,
          totalExperience: Number(form.totalExperience),
          relevantExperience: Number(form.relevantExperience),
          currentCTC: Number(form.currentCTC),
          expectedCTC: Number(form.expectedCTC),
          noticePeriod: form.noticePeriod,
          currentLocation: form.currentLocation,
          relocate: form.relocate === 'yes',
          highestDegree: form.highestDegree,
          stream: form.stream,
          graduationYear: Number(form.graduationYear),
          aboutYourself: form.aboutYourself,
        },
        form.resume!,
      )
      toast.success('Application submitted successfully!')
      navigate('/applied')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not submit application.'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!position) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Apply for Position</h1>
        <p className="mt-1 text-sm text-gray-500">
          {position.title} <span className="ml-2 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-600">{position.level}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <VoiceAgent formState={voiceFormState} positions={openPositions} onFieldExtracted={applyVoiceField} />
        {/* Personal Information */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-900">
            <UserIcon size={16} className="text-brand-600" /> Personal Information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="First Name" error={errors.firstName}>
              <input className={inputClass(!!errors.firstName)} value={form.firstName} onChange={(e) => update('firstName', e.target.value)} />
            </Field>
            <Field label="Last Name" error={errors.lastName}>
              <input className={inputClass(!!errors.lastName)} value={form.lastName} onChange={(e) => update('lastName', e.target.value)} />
            </Field>
            <Field label="Email Address">
              <input className={inputClass(false) + ' bg-gray-100 text-gray-400'} value={user?.email || ''} readOnly />
            </Field>
            <Field label="Phone Number" error={errors.phone}>
              <input
                className={inputClass(!!errors.phone)}
                placeholder="+1 (555) 000-0000"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </Field>
            <Field label="LinkedIn Profile (optional)" className="sm:col-span-2">
              <input
                className={inputClass(false)}
                placeholder="linkedin.com/in/yourname"
                value={form.linkedin}
                onChange={(e) => update('linkedin', e.target.value)}
              />
            </Field>
          </div>
        </section>

        {/* Position Details */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-900">
            <Briefcase size={16} className="text-brand-600" /> Position Details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Position Applying For" error={errors.positionApplyingFor} className="sm:col-span-2">
              <select
                className={inputClass(!!errors.positionApplyingFor)}
                value={form.positionApplyingFor}
                onChange={(e) => update('positionApplyingFor', e.target.value)}
              >
                <option value="">Select a position</option>
                {POSITION_DROPDOWN_OPTIONS.map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </Field>
            <Field label="Total Experience (years)" error={errors.totalExperience}>
              <input
                type="number"
                min={0}
                className={inputClass(!!errors.totalExperience)}
                value={form.totalExperience}
                onChange={(e) => update('totalExperience', e.target.value)}
              />
            </Field>
            <Field label="Relevant Experience (years)" error={errors.relevantExperience}>
              <input
                type="number"
                min={0}
                className={inputClass(!!errors.relevantExperience)}
                value={form.relevantExperience}
                onChange={(e) => update('relevantExperience', e.target.value)}
              />
            </Field>
            <Field label="Current CTC (LPA)" error={errors.currentCTC}>
              <input
                type="number"
                min={0}
                className={inputClass(!!errors.currentCTC)}
                value={form.currentCTC}
                onChange={(e) => update('currentCTC', e.target.value)}
              />
            </Field>
            <Field label="Expected CTC (LPA)" error={errors.expectedCTC}>
              <input
                type="number"
                min={0}
                className={inputClass(!!errors.expectedCTC)}
                value={form.expectedCTC}
                onChange={(e) => update('expectedCTC', e.target.value)}
              />
            </Field>
            <Field label="Notice Period" error={errors.noticePeriod}>
              <select
                className={inputClass(!!errors.noticePeriod)}
                value={form.noticePeriod}
                onChange={(e) => update('noticePeriod', e.target.value)}
              >
                <option value="">Select notice period</option>
                {NOTICE_PERIOD_OPTIONS.map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </Field>
            <Field label="Current Location" error={errors.currentLocation}>
              <input
                placeholder="City, State"
                className={inputClass(!!errors.currentLocation)}
                value={form.currentLocation}
                onChange={(e) => update('currentLocation', e.target.value)}
              />
            </Field>
            <Field label="Comfortable to Relocate to Pune?" error={errors.relocate}>
              <div className="flex gap-3 pt-1.5">
                {(['yes', 'no'] as const).map((val) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => update('relocate', val)}
                    className={`flex-1 rounded-full border py-2 text-sm font-semibold capitalize transition-colors ${
                      form.relocate === val ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-500'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </section>

        {/* Education */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-900">
            <FileText size={16} className="text-brand-600" /> Education
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Highest Degree" error={errors.highestDegree}>
              <select
                className={inputClass(!!errors.highestDegree)}
                value={form.highestDegree}
                onChange={(e) => update('highestDegree', e.target.value)}
              >
                <option value="">Select degree</option>
                {DEGREE_OPTIONS.map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </Field>
            <Field label="Stream" error={errors.stream}>
              <input
                placeholder="e.g. Computer Science"
                className={inputClass(!!errors.stream)}
                value={form.stream}
                onChange={(e) => update('stream', e.target.value)}
              />
            </Field>
            <Field label="Graduation Year" error={errors.graduationYear}>
              <input
                type="number"
                className={inputClass(!!errors.graduationYear)}
                value={form.graduationYear}
                onChange={(e) => update('graduationYear', e.target.value)}
              />
            </Field>
          </div>
        </section>

        {/* About + Resume */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-gray-900">Tell Us About Yourself</h2>
          <Field error={errors.aboutYourself}>
            <textarea
              rows={4}
              className={inputClass(!!errors.aboutYourself) + ' rounded-2xl'}
              placeholder="Briefly describe your background and why you're a great fit..."
              value={form.aboutYourself}
              onChange={(e) => update('aboutYourself', e.target.value)}
            />
          </Field>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-semibold text-gray-800">Upload Resume (PDF or DOC)</label>
            <label
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed py-6 text-sm text-gray-500 transition-colors ${
                errors.resume ? 'border-red-300 bg-red-50/40' : 'border-gray-200 hover:border-brand-300 hover:bg-brand-50/30'
              }`}
            >
              <Upload size={16} />
              {form.resume ? form.resume.name : 'Click to upload, or drag and drop'}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => update('resume', e.target.files?.[0] || null)}
              />
            </label>
            {errors.resume && <p className="mt-1 text-xs text-red-500">{errors.resume}</p>}
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand-600 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? 'Submitting…' : 'Submit Application'}
        </button>
      </form>
    </div>
  )
}

function Field({
  label,
  error,
  children,
  className = '',
}: {
  label?: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      {label && <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</label>}
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

function inputClass(hasError: boolean) {
  return `w-full rounded-full border bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${
    hasError ? 'border-red-300 focus:ring-red-100' : 'border-gray-200 focus:border-brand-500 focus:ring-brand-100'
  }`
}
