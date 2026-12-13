import { describe, expect, it } from 'vitest'
import { detectFileType, prepareFiles, safeFileName } from '../worker/schemas/application'
import { subscriberSchema } from '../worker/schemas/subscriber'

const token = 'turnstile-token'

describe('subscriberSchema', () => {
  it('accepts a valid monthly registration', () => {
    const parsed = subscriberSchema.safeParse({
      name: 'أحمد علي',
      phone: '777111222',
      amount: '1000',
      email: '',
      turnstileToken: token,
    })

    expect(parsed.success).toBe(true)

    if (parsed.success) {
      expect(parsed.data.amount).toBe(1000)
      expect(parsed.data.email).toBeNull()
    }
  })

  it('rejects a missing name and an invalid email', () => {
    const parsed = subscriberSchema.safeParse({
      name: ' ',
      phone: '12',
      amount: 0,
      email: 'not-an-email',
      turnstileToken: '',
    })

    expect(parsed.success).toBe(false)

    if (!parsed.success) {
      const fields = parsed.error.issues.map((issue) => String(issue.path[0]))
      expect(fields).toEqual(expect.arrayContaining(['name', 'phone', 'amount', 'email', 'turnstileToken']))
    }
  })
})

describe('application files', () => {
  it('recognizes jpeg, png, and pdf signatures', () => {
    expect(detectFileType(new Uint8Array([0xff, 0xd8, 0xff, 0x00]))).toBe('image/jpeg')
    expect(detectFileType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('image/png')
    expect(detectFileType(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe('application/pdf')
    expect(detectFileType(new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04]))).toBeNull()
  })

  it('rejects a file that is not a real image or pdf', async () => {
    const file = new File([new Uint8Array([1, 2, 3, 4, 5])], 'notes.pdf', { type: 'application/pdf' })
    const result = await prepareFiles([file])

    expect(result).toEqual({ error: 'يجب أن تكون الملفات بصيغة JPG, PNG أو PDF' })
  })

  it('keeps a readable file name', () => {
    expect(safeFileName('../../تقرير.pdf')).toBe('تقرير.pdf')
  })
})
