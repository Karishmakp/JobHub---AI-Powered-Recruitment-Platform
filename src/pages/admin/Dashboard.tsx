import React, { useEffect, useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Users, TrendingUp, Clock, Sparkles } from 'lucide-react'
import Card from '../../components/Card'
import { fetchAllApplications } from '../../data/store'
import { Application } from '../../types'
import {
  byPosition,
  byExperienceLevel,
  statusBreakdown,
  relocationPreference,
  topLocations,
  ctcRangeBuckets,
  experienceDistribution,
  volumeOverTime,
  PALETTE,
} from '../../utils/analytics'

function KpiCard({
  icon,
  value,
  label,
  hint,
  bg,
}: {
  icon: React.ReactNode
  value: string | number
  label: string
  hint: string
  bg: string
}) {
  return (
    <Card>
      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>{icon}</div>
      <p className="text-3xl font-extrabold text-gray-900">{value}</p>
      <p className="mt-1 text-sm font-semibold text-gray-700">{label}</p>
      <p className="text-xs text-gray-400">{hint}</p>
    </Card>
  )
}

export default function AdminDashboard() {
  const [apps, setApps] = useState<Application[] | null>(null)

  useEffect(() => {
    fetchAllApplications().then(setApps)
  }, [])

  const stats = useMemo(() => {
    if (!apps) return null
    const now = new Date('2026-06-28')
    const weekAgo = new Date(now)
    weekAgo.setDate(now.getDate() - 7)
    const thisWeek = apps.filter((a) => new Date(a.appliedOn) >= weekAgo).length
    const pending = apps.filter((a) => a.status === 'Pending' || a.status === 'Under Review').length
    const analyzed = apps.filter((a) => a.aiMatch && typeof a.aiMatch.score === 'number')
    const shortlisted = apps.filter((a) => a.status === 'Shortlisted').length
    const interview = analyzed.filter((a) => a.aiMatch?.recommendation === 'interview').length
    const averageMatchScore = analyzed.length ? Math.round(analyzed.reduce((total, a) => total + a.aiMatch!.score, 0) / analyzed.length) : null
    return {
      total: apps.length,
      thisWeek,
      pending,
      pendingPct: apps.length ? Math.round((pending / apps.length) * 100) : 0,
      shortlisted,
      interview,
      analyzed: analyzed.length,
      averageMatchScore,
    }
  }, [apps])

  if (!apps || !stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  const positionData = byPosition(apps)
  const experienceLevelData = byExperienceLevel(apps)
  const volumeData = volumeOverTime(apps)
  const statusData = statusBreakdown(apps)
  const relocationData = relocationPreference(apps)
  const locationData = topLocations(apps)
  const ctcData = ctcRangeBuckets(apps)
  const experienceDistData = experienceDistribution(apps)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Hiring pipeline overview · Week of Jun 23, 2026</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          icon={<Users size={18} className="text-brand-600" />}
          bg="bg-brand-50"
          value={stats.total}
          label="Total Applications"
          hint="All time"
        />
        <KpiCard
          icon={<TrendingUp size={18} className="text-emerald-600" />}
          bg="bg-emerald-50"
          value={stats.thisWeek}
          label="This Week"
          hint="Last 7 days"
        />
        <KpiCard
          icon={<Clock size={18} className="text-amber-600" />}
          bg="bg-amber-50"
          value={stats.pending}
          label="Pending Review"
          hint={`${stats.pendingPct}% of total`}
        />
      </div>

      <Card title="AI Hiring Copilot" subtitle="Decision support from analyzed, job-related qualifications">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <InsightMetric label="Shortlisted" value={stats.shortlisted} tone="emerald" />
          <InsightMetric label="Interview recommended" value={stats.interview} tone="blue" />
          <InsightMetric label="Analyzed" value={`${stats.analyzed}/${stats.total}`} tone="violet" />
          <InsightMetric label="Average match" value={stats.averageMatchScore === null ? '—' : `${stats.averageMatchScore}%`} tone="amber" />
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-gray-50 p-3 text-xs leading-5 text-gray-500"><Sparkles size={15} className="mt-0.5 shrink-0 text-violet-500" />Candidate skills are not captured as a structured field in this application flow, so no top-skills ranking is shown.</div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Applications by Position" subtitle="All-time totals">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={positionData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#9095a8' }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={50}
              />
              <YAxis tick={{ fontSize: 11, fill: '#9095a8' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="By Experience Level" subtitle={`${apps.length} total`}>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={220}>
              <PieChart>
                <Pie data={experienceLevelData} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {experienceLevelData.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2 text-sm">
              {experienceLevelData.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
                    />
                    {d.name}
                  </span>
                  <span className="font-semibold text-gray-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card title="Application Volume Over Time" subtitle="Weekly applications">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={volumeData} margin={{ left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9095a8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#9095a8' }} />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#4f46e0" strokeWidth={2.5} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Experience Distribution" subtitle="Applicants by years of experience">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={experienceDistData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9095a8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9095a8' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#7a7ff5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Application Status Breakdown" subtitle={`${apps.length} total`}>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie data={statusData} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2 text-sm">
              {statusData.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
                    />
                    {d.name}
                  </span>
                  <span className="font-semibold text-gray-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Relocation Preference" subtitle="Willing to relocate to Pune" className="lg:col-span-1">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={relocationData} dataKey="value" outerRadius={80} label>
                {relocationData.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Top Applicant Locations" className="lg:col-span-1">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={locationData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef0f5" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9095a8' }} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10, fill: '#9095a8' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#9ea5ff" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Expected CTC Range" subtitle="In LPA" className="lg:col-span-1">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ctcData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#9095a8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9095a8' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}

function InsightMetric({ label, value, tone }: { label: string; value: string | number; tone: 'emerald' | 'blue' | 'violet' | 'amber' }) {
  const tones = { emerald: 'bg-emerald-50 text-emerald-700', blue: 'bg-blue-50 text-blue-700', violet: 'bg-violet-50 text-violet-700', amber: 'bg-amber-50 text-amber-700' }
  return <div className={`rounded-xl p-3 ${tones[tone]}`}><p className="text-xl font-extrabold">{value}</p><p className="mt-1 text-xs font-semibold">{label}</p></div>
}
