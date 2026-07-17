import { Application } from '../types'

export function byPosition(apps: Application[]) {
  const counts = new Map<string, number>()
  apps.forEach((a) => counts.set(a.positionTitle, (counts.get(a.positionTitle) || 0) + 1))
  return Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
}

const EXPERIENCE_ORDER = ['Entry', 'Junior', 'Mid', 'Senior'] as const

export function byExperienceLevel(apps: Application[]) {
  const counts = new Map<string, number>()
  apps.forEach((a) => counts.set(a.level, (counts.get(a.level) || 0) + 1))
  return EXPERIENCE_ORDER.map((level) => ({ name: level, value: counts.get(level) || 0 })).filter(
    (d) => d.value > 0,
  )
}

export function statusBreakdown(apps: Application[]) {
  const order = ['Pending', 'Under Review', 'Shortlisted', 'Rejected'] as const
  const counts = new Map<string, number>()
  apps.forEach((a) => counts.set(a.status, (counts.get(a.status) || 0) + 1))
  return order.map((status) => ({ name: status, value: counts.get(status) || 0 })).filter((d) => d.value > 0)
}

export function relocationPreference(apps: Application[]) {
  const willing = apps.filter((a) => a.relocate).length
  const notWilling = apps.length - willing
  return [
    { name: 'Willing', value: willing },
    { name: 'Not Willing', value: notWilling },
  ].filter((d) => d.value > 0)
}

export function topLocations(apps: Application[], limit = 6) {
  const counts = new Map<string, number>()
  apps.forEach((a) => counts.set(a.currentLocation, (counts.get(a.currentLocation) || 0) + 1))
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function ctcRangeBuckets(apps: Application[]) {
  const buckets = [
    { name: '0-10 LPA', min: 0, max: 10 },
    { name: '10-20 LPA', min: 10, max: 20 },
    { name: '20-30 LPA', min: 20, max: 30 },
    { name: '30-40 LPA', min: 30, max: 40 },
    { name: '40+ LPA', min: 40, max: Infinity },
  ]
  return buckets.map((b) => ({
    name: b.name,
    count: apps.filter((a) => a.expectedCTC >= b.min && a.expectedCTC < b.max).length,
  }))
}

export function experienceDistribution(apps: Application[]) {
  const buckets = [
    { name: '0-1 yr', min: 0, max: 1 },
    { name: '1-3 yr', min: 1, max: 3 },
    { name: '3-5 yr', min: 3, max: 5 },
    { name: '5+ yr', min: 5, max: Infinity },
  ]
  return buckets.map((b) => ({
    name: b.name,
    count: apps.filter((a) => a.totalExperience >= b.min && a.totalExperience < b.max).length,
  }))
}

// Buckets applications into ISO weeks for a trend line, e.g. "Jun W1".
export function volumeOverTime(apps: Application[]) {
  const byWeek = new Map<string, { label: string; sortKey: string; count: number }>()

  apps.forEach((a) => {
    const date = new Date(a.appliedOn)
    const month = date.toLocaleString('en-US', { month: 'short' })
    const dayOfMonth = date.getDate()
    const weekOfMonth = Math.ceil(dayOfMonth / 7)
    const label = `${month} W${weekOfMonth}`
    const sortKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}-${weekOfMonth}`
    const existing = byWeek.get(sortKey)
    if (existing) existing.count += 1
    else byWeek.set(sortKey, { label, sortKey, count: 1 })
  })

  return Array.from(byWeek.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((d) => ({ name: d.label, count: d.count }))
}

export const PALETTE = ['#4f46e0', '#7a7ff5', '#9ea5ff', '#c3c8ff', '#e0e3ff']
