import { readApiError } from '@/lib/api'

export type ApplicationSummary = {
  id: number
  name: string
  phone: string
  status: string
  createdAt: string
}

export type ApplicationFile = {
  id: number
  originalName: string
  contentType: string
  sizeBytes: number
  createdAt: string
}

export type ApplicationDetail = ApplicationSummary & {
  description: string
  adminNotes: string | null
  reviewedAt: string | null
  files: ApplicationFile[]
}

export type SubscriberRecord = {
  id: number
  name: string
  phone: string
  amount: number
  email: string | null
  createdAt: string
}

export type AdminStats = {
  ok: true
  applications: number
  pendingApplications: number
  subscribers: number
  latestApplications: ApplicationSummary[]
}

const statusLabels: Record<string, string> = {
  pending: 'قيد الانتظار',
  under_review: 'تحت المراجعة',
  approved: 'مقبول',
  rejected: 'مرفوض',
  completed: 'مكتمل',
}

const statusClasses: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900',
  under_review: 'bg-sky-100 text-sky-900',
  approved: 'bg-emerald-100 text-emerald-900',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-stone-200 text-stone-700',
}

let knownSession: { email: string } | null | undefined

export function statusLabel(status: string): string {
  return statusLabels[status] ?? status
}

export function statusClass(status: string): string {
  return statusClasses[status] ?? 'bg-stone-200 text-stone-700'
}

export function formatDate(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function formatAmount(amount: number): string {
  return `${new Intl.NumberFormat('ar').format(amount)} ريال`
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} بايت`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} ك.ب`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`
}

export function setAdminSession(email: string): void {
  knownSession = { email }
}

export function clearAdminSession(): void {
  knownSession = null
}

export async function loadAdminSession(): Promise<{ email: string } | null> {
  if (knownSession !== undefined) {
    return knownSession
  }

  try {
    const response = await fetch('/api/admin/me', { credentials: 'same-origin', cache: 'no-store' })

    if (!response.ok) {
      knownSession = null
      return null
    }

    const data = (await response.json()) as { email?: string }
    knownSession = { email: data.email ?? '' }
    return knownSession
  } catch {
    return null
  }
}

export async function adminSend<T>(url: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; message: string; fields: Record<string, string> }> {
  const response = await fetch(url, {
    cache: 'no-store',
    ...init,
    credentials: 'same-origin',
  })

  if (response.status === 401) {
    clearAdminSession()

    if (!window.location.pathname.startsWith('/admin/login')) {
      window.location.assign('/admin/login')
    }

    return { ok: false, message: 'يلزم تسجيل الدخول.', fields: {} }
  }

  if (!response.ok) {
    const error = await readApiError(response)
    return { ok: false, message: error.message, fields: error.fields }
  }

  return { ok: true, data: (await response.json()) as T }
}

export function jsonInit(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }
}
