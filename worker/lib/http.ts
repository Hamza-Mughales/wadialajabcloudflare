import type { Context } from 'hono'
import type { ZodError } from 'zod'

export function fieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {}

  for (const issue of error.issues) {
    const key = issue.path[0]

    if (typeof key === 'string' && fields[key] === undefined) {
      fields[key] = issue.message
    }
  }

  return fields
}

export function jsonError(
  c: Context,
  status: 400 | 401 | 404 | 413 | 429 | 500 | 503,
  error: string,
  extra?: { message?: string; fields?: Record<string, string> },
): Response {
  return c.json(
    {
      ok: false as const,
      error,
      message: extra?.message,
      fields: extra?.fields,
    },
    status,
  )
}

export function clientIp(c: Context): string {
  return c.req.header('cf-connecting-ip') ?? 'unknown'
}

export function isHoneypotFilled(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0
}
