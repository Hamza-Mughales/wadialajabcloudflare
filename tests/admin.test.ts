import { describe, expect, it } from 'vitest'
import { createSessionToken, passwordsMatch, SESSION_TTL_SECONDS, verifySessionToken } from '../worker/lib/session'
import { applicationUpdateSchema, loginSchema, subscriberUpdateSchema } from '../worker/schemas/admin'

const secret = 'test-session-secret-value'
const now = Date.parse('2026-01-01T00:00:00Z')

describe('admin session', () => {
  it('accepts a fresh token and rejects a tampered or expired one', async () => {
    const token = await createSessionToken(secret, now)

    expect(await verifySessionToken(token, secret, now + 1000)).toBe(true)
    expect(await verifySessionToken(token, secret, now + SESSION_TTL_SECONDS * 1000)).toBe(false)
    expect(await verifySessionToken(token, 'another-session-secret', now)).toBe(false)

    const [payload, signature] = token.split('.')
    expect(await verifySessionToken(`${Number(payload) + 1}.${signature}`, secret, now)).toBe(false)
    expect(await verifySessionToken('not-a-token', secret, now)).toBe(false)
  })

  it('compares the whole password', () => {
    expect(passwordsMatch('change-me', 'change-me')).toBe(true)
    expect(passwordsMatch('change-me', 'change-mx')).toBe(false)
    expect(passwordsMatch('change-me', 'change-me-longer')).toBe(false)
  })
})

describe('admin schemas', () => {
  it('accepts a staff review update and clears blank notes', () => {
    const parsed = applicationUpdateSchema.safeParse({
      name: 'أحمد علي',
      phone: '777111222',
      description: 'يحتاج عملية',
      status: 'under_review',
      adminNotes: '   ',
    })

    expect(parsed.success).toBe(true)

    if (parsed.success) {
      expect(parsed.data.adminNotes).toBeNull()
      expect(parsed.data.status).toBe('under_review')
    }
  })

  it('rejects an unknown request status', () => {
    const parsed = applicationUpdateSchema.safeParse({
      name: 'أحمد علي',
      phone: '777111222',
      description: 'يحتاج عملية',
      status: 'archived',
      adminNotes: '',
    })

    expect(parsed.success).toBe(false)
  })

  it('accepts a subscriber edit and a login', () => {
    const subscriber = subscriberUpdateSchema.safeParse({
      name: 'أحمد علي',
      phone: '777111222',
      amount: '1000',
      email: '',
    })
    const login = loginSchema.safeParse({ email: 'admin@wadialajab.org', password: 'change-me' })

    expect(subscriber.success).toBe(true)
    expect(login.success).toBe(true)

    if (subscriber.success) {
      expect(subscriber.data.amount).toBe(1000)
      expect(subscriber.data.email).toBeNull()
    }
  })
})
