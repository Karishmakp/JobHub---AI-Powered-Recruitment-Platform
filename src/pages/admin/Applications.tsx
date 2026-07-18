import React, { useEffect, useMemo, useState } from 'react'
import { Search, Eye, Download, Filter, Volume2, X, Sparkles, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { analyzeApplication, fetchAllApplications, updateApplicationStatus } from '../../data/store'
import { AiRecommendation, Application, ApplicationStatus } from '../../types'
import { speakMatchBriefing, speechSupported } from '../../lib/speech'

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Pending: 'bg-amber-50 text-amber-600',
  'Under Review': 'bg-blue-50 text-blue-600',
  Shortlisted: 'bg-emerald-50 text-emerald-600',
  Rejected: 'bg-red-50 text-red-600',
}

const PAGE_SIZE = 5
const RECOMMENDATION_STYLES: Record<AiRecommendation, string> = {
  shortlist: 'bg-emerald-50 text-emerald-700', interview: 'bg-blue-50 text-blue-700', hold: 'bg-amber-50 text-amber-700', reject: 'bg-red-50 text-red-700',
}

export default function AdminApplications() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [positionFilter, setPositionFilter] = useState('All Positions')
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const [page, setPage] = useState(1)
  const [briefingApp, setBriefingApp] = useState<Application | null>(null)
  const [canSpeak] = useState(() => speechSupported())
  const [analyzingId, setAnalyzingId] = useState<string | null>(null)
  const [analysisErrors, setAnalysisErrors] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetchAllApplications()
      .then(setApps)
      .finally(() => setLoading(false))
  }, [])

  const positions = useMemo(() => ['All Positions', ...new Set(apps.map((a) => a.positionTitle))], [apps])
  const statuses: string[] = ['All Statuses', 'Pending', 'Under Review', 'Shortlisted', 'Rejected']

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      const matchesSearch =
        `${a.firstName} ${a.lastName} ${a.email}`.toLowerCase().includes(search.toLowerCase()) || search === ''
      const matchesPosition = positionFilter === 'All Positions' || a.positionTitle === positionFilter
      const matchesStatus = statusFilter === 'All Statuses' || a.status === statusFilter
      return matchesSearch && matchesPosition && matchesStatus
    })
  }, [apps, search, positionFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  async function handleStatusChange(id: string, status: ApplicationStatus) {
    try {
      await updateApplicationStatus(id, status)
      setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
      toast.success('Status updated')
    } catch {
      toast.error('Could not update status')
    }
  }

  async function handleAnalyze(id: string) {
    setAnalyzingId(id)
    try {
      const updated = await analyzeApplication(id)
      setApps((prev) => prev.map((application) => application.id === id ? updated : application))
      setBriefingApp((current) => current?.id === id ? updated : current)
      setAnalysisErrors((current) => ({ ...current, [id]: !updated.aiMatch }))
      toast.success(updated.aiMatch ? 'AI match analysis complete' : 'Analysis completed without a score')
    } catch {
      setAnalysisErrors((current) => ({ ...current, [id]: true }))
      toast.error('Could not analyze application')
    } finally {
      setAnalyzingId(null)
    }
  }

  function handlePreview(app: Application) {
    window.open(app.resumeUrl, '_blank', 'noopener,noreferrer')
  }

  function handleDownload(app: Application) {
    const link = document.createElement('a')
    link.href = app.resumeUrl
    link.download = app.resumeFileName
    link.target = '_blank'
    link.rel = 'noopener,noreferrer'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">All Applications</h1>
        <p className="text-sm text-gray-500">{filtered.length} candidates in pipeline</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search candidates..."
            className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />
          <select
            value={positionFilter}
            onChange={(e) => {
              setPositionFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-full border border-gray-200 bg-white px-3 py-2.5 text-sm shadow-sm focus:outline-none"
          >
            {positions.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-full border border-gray-200 bg-white px-3 py-2.5 text-sm shadow-sm focus:outline-none"
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wide text-gray-400">
                <th className="px-5 py-3 font-semibold">Candidate</th>
                <th className="px-5 py-3 font-semibold">Position</th>
                <th className="px-5 py-3 font-semibold">Experience</th>
                <th className="px-5 py-3 font-semibold">CTC (Cur/Exp)</th>
                <th className="px-5 py-3 font-semibold">Location</th>
                <th className="px-5 py-3 font-semibold">Relocate</th>
                <th className="px-5 py-3 font-semibold">Applied</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">AI Match</th>
                <th className="px-5 py-3 font-semibold">Resume</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-center text-gray-400">
                    Loading applications…
                  </td>
                </tr>
              ) : pageItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-center text-gray-400">
                    No candidates match your filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((a) => (
                  <tr key={a.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        {a.firstName} {a.lastName}
                      </p>
                      <p className="text-xs text-gray-400">{a.email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{a.positionTitle}</td>
                    <td className="px-5 py-4 text-gray-600">{a.totalExperience} yrs</td>
                    <td className="px-5 py-4 text-gray-600">
                      {a.currentCTC} / {a.expectedCTC} LPA
                    </td>
                    <td className="px-5 py-4 text-gray-600">{a.currentLocation}</td>
                    <td className="px-5 py-4 text-gray-600">{a.relocate ? 'Yes' : 'No'}</td>
                    <td className="px-5 py-4 text-gray-600">{a.appliedOn}</td>
                    <td className="px-5 py-4">
                      <select
                        value={a.status}
                        onChange={(e) => handleStatusChange(a.id, e.target.value as ApplicationStatus)}
                        className={`rounded-full border-0 px-3 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-200 ${STATUS_STYLES[a.status]}`}
                      >
                        {(['Pending', 'Under Review', 'Shortlisted', 'Rejected'] as ApplicationStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      {a.aiMatch ? (
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setBriefingApp(a)} aria-label={`View AI brief, ${a.aiMatch.score} match score`} className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700 hover:bg-violet-100">
                            {a.aiMatch.score}%
                          </button>
                          <button type="button" onClick={() => setBriefingApp(a)} className="text-xs font-semibold text-violet-700 hover:text-violet-900">View AI Brief</button>
                          {canSpeak && <button type="button" onClick={() => speakMatchBriefing(a.aiMatch!)} title="Listen to or pause the AI match briefing" className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-50"><Volume2 size={13} /> Listen</button>}
                        </div>
                      ) : <div className="space-y-1"><button type="button" disabled={analyzingId === a.id} onClick={() => handleAnalyze(a.id)} className="rounded-full border border-violet-200 px-2.5 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-50 disabled:cursor-wait disabled:opacity-60">{analyzingId === a.id ? 'Analyzing…' : 'Analyze'}</button>{analysisErrors[a.id] && <p className="text-[10px] text-amber-600">AI unavailable — retry</p>}</div>}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handlePreview(a)}
                          title="Preview resume"
                          className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => handleDownload(a)}
                          title="Download resume"
                          className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm">
            <span className="text-gray-400">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      {briefingApp?.aiMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4" role="dialog" aria-modal="true" aria-label="AI match details">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4"><div><p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-violet-600"><Sparkles size={14} /> AI Hiring Copilot</p><h2 className="mt-1 text-xl font-extrabold text-gray-900">Candidate decision brief</h2><p className="text-sm text-gray-500">{briefingApp.firstName} {briefingApp.lastName} · {briefingApp.positionTitle}</p></div><button type="button" onClick={() => setBriefingApp(null)} aria-label="Close AI brief" className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"><X size={18} /></button></div>
            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl bg-violet-50 p-4"><div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-violet-500 bg-white text-xl font-extrabold text-violet-700">{briefingApp.aiMatch.score}%</div><div><span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${RECOMMENDATION_STYLES[briefingApp.aiMatch.recommendation]}`}>{briefingApp.aiMatch.recommendation}</span><p className="mt-2 max-w-lg text-sm leading-6 text-gray-700">{briefingApp.aiMatch.summary}</p></div></div>
            <BriefSection title="Why they match" items={(briefingApp.aiMatch.reasoning ?? []).length ? briefingApp.aiMatch.reasoning : (briefingApp.aiMatch.strengths ?? [])} tone="emerald" />
            <BriefSection title="Potential gaps" items={briefingApp.aiMatch.gaps ?? []} tone="amber" />
            <BriefSection title="Suggested interview questions" items={briefingApp.aiMatch.interviewQuestions ?? []} tone="violet" numbered />
            <p className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs leading-5 text-gray-600">This assessment is based only on job-related qualifications and is intended to support—not replace—human hiring decisions.</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-gray-400">Analyzed {new Date(briefingApp.aiMatch.analyzedAt).toLocaleString()} · {briefingApp.aiMatch.model}</p><div className="flex gap-2">{canSpeak && <button type="button" onClick={() => speakMatchBriefing(briefingApp.aiMatch!)} className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"><Volume2 size={16} /> Listen</button>}<button type="button" disabled={analyzingId === briefingApp.id} onClick={() => handleAnalyze(briefingApp.id)} className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"><RefreshCw size={16} className={analyzingId === briefingApp.id ? 'animate-spin' : ''} /> Re-analyze</button></div></div>
          </div>
        </div>
      )}
    </div>
  )
}

function BriefSection({ title, items, tone, numbered = false }: { title: string; items: string[]; tone: 'emerald' | 'amber' | 'violet'; numbered?: boolean }) {
  const colors = { emerald: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', violet: 'bg-violet-50 text-violet-700' }
  return <section className="mt-5"><h3 className="text-sm font-bold text-gray-900">{title}</h3><ul className="mt-2 space-y-2">{items.map((item, index) => <li key={`${item}-${index}`} className="flex gap-2 text-sm text-gray-700"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${colors[tone]}`}>{numbered ? index + 1 : '✓'}</span>{item}</li>)}</ul></section>
}
