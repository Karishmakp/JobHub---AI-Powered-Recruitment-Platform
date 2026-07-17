import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, Mail, Lock, User as UserIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

type Tab = 'login' | 'signup'

export default function Login() {
  const [tab, setTab] = useState<Tab>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const { loginWithPassword, signUpWithPassword, loginWithProvider } = useAuth()
  const navigate = useNavigate()

  function validate(): boolean {
    const next: Record<string, string> = {}
    if (tab === 'signup' && !fullName.trim()) next.fullName = 'Full name is required.'
    if (!email.trim()) next.email = 'Email address is required.'
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Password is required.'
    else if (tab === 'signup' && password.length < 6) next.password = 'Password must be at least 6 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      if (tab === 'login') {
        await loginWithPassword(email, password)
        toast.success('Welcome back!')
      } else {
        await signUpWithPassword(fullName, email, password)
        toast.success('Account created!')
      }
      navigate('/redirect')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setErrors((prev) => ({ ...prev, form: message }))
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleProvider(provider: 'google' | 'microsoft') {
    setSubmitting(true)
    try {
      await loginWithProvider(provider)
      toast.success('Signed in successfully!')
      navigate('/redirect')
    } catch {
      toast.error('Could not sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3f4f8] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Briefcase size={22} />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">Job Portal</h1>
          <p className="mt-1 text-sm text-gray-500">The smart way to find your next role</p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex rounded-full bg-gray-100 p-1">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
                tab === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setTab('signup')}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
                tab === 'signup' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {errors.form && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
                {errors.form}
              </div>
            )}

            {tab === 'signup' && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-800">Full Name</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jordan Smith"
                    className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </div>
                {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-800">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-800">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === 'login' ? 'Enter your password' : 'Create a password (6+ chars)'}
                  className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">or continue with</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleProvider('google')}
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-full border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                G
              </span>
              Google
            </button>
            <button
              type="button"
              onClick={() => handleProvider('microsoft')}
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-full border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                M
              </span>
              Microsoft
            </button>
          </div>

          <p className="mt-5 text-center text-xs text-gray-400">
            Demo: use <span className="font-medium text-brand-600">admin@gmail.com / 123456</span> for admin access
          </p>
        </div>
      </div>
    </div>
  )
}
