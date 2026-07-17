import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, Calendar } from 'lucide-react'
import { fetchApplicationsByUser } from '../../data/store'
import { Application, ApplicationStatus } from '../../types'
import { useAuth } from '../../context/AuthContext'

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Pending: 'bg-amber-50 text-amber-600',
  'Under Review': 'bg-blue-50 text-blue-600',
  Shortlisted: 'bg-emerald-50 text-emerald-600',
  Rejected: 'bg-red-50 text-red-600',
}

const LEVEL_STYLES: Record<string, string> = {
  Entry: 'bg-blue-50 text-blue-600',
  Junior: 'bg-emerald-50 text-emerald-600',
  Mid: 'bg-amber-50 text-amber-600',
  Senior: 'bg-purple-50 text-purple-600',
}

export default function AppliedPositions() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return
    fetchApplicationsByUser(user.uid)
      .then(setApps)
      .finally(() => setLoading(false))
  }, [user])

  const summary = {
    total: apps.length,
    underReview: apps.filter((a) => a.status === 'Under Review').length,
    shortlisted: apps.filter((a) => a.status === 'Shortlisted').length,
    rejected: apps.filter((a) => a.status === 'Rejected').length,
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Applied Positions</h1>
          <p className="text-sm text-gray-500">Track the status of your applications</p>
        </div>
        <button
          onClick={() => navigate('/positions')}
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        >
          Browse Positions
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard value={summary.total} label="Total Applied" color="text-gray-900" />
        <SummaryCard value={summary.underReview} label="Under Review" color="text-blue-600" />
        <SummaryCard value={summary.shortlisted} label="Shortlisted" color="text-emerald-600" />
        <SummaryCard value={summary.rejected} label="Rejected" color="text-red-500" />
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        </div>
      ) : apps.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-gray-500">You haven't applied to any positions yet.</p>
          <button
            onClick={() => navigate('/positions')}
            className="mt-4 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Browse Open Positions
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Briefcase size={18} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-gray-900">{a.positionTitle}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${LEVEL_STYLES[a.level]}`}>
                      {a.level}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400">
                    <Calendar size={12} /> Applied {a.appliedOn}
                  </p>
                </div>
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[a.status]}`}>
                {a.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SummaryCard({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
      <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
      <p className="text-xs font-medium text-gray-500">{label}</p>
    </div>
  )
}
