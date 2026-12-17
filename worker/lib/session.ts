export const ADMIN_COOKIE = 'wadialajab_admin'
export const SESSION_TTL_SECONDS = 60 * 60 * 12

export async function createSessionToken(secret: string, now = Date.now()): Promise<string> {
  const expiresAt = Math.floor(now / 1000) + SESSION_TTL_SECONDS
  const payload = String(expiresAt)
  const signature = await sign(payload, secret)

  return `${payload}.${signature}`
}

export async function verifySessionToken(token: string, secret: string, now = Date.now()): Promise<boolean> {
  const parts = token.split('.')

  if (parts.length !== 2) {
    return false
  }

  const [payload, signature] = parts

  if (!payload || !signature || !/^\d+$/.test(payload)) {
    return false
  }

  const expiresAt = Number(payload)

  if (!Number.isSafeInteger(expiresAt) || expiresAt * 1000 <= now) {
    return false
  }

  const expected = await sign(payload, secret)

  return safeEqual(signature, expected)
}

export function passwordsMatch(input: string, expected: string): boolean {
  return safeEqual(input, expected)
}

async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))

  return bytesToBase64Url(signature)
}

function bytesToBase64Url(bytes: ArrayBuffer): string {
  let binary = ''
  const view = new Uint8Array(bytes)

  for (const byte of view) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function safeEqual(left: string, right: string): boolean {
  const a = new TextEncoder().encode(left)
  const b = new TextEncoder().encode(right)
  const length = Math.max(a.length, b.length, 1)
  let difference = a.length === b.length ? 0 : 1

  for (let index = 0; index < length; index += 1) {
    difference |= (a[index] ?? 0) ^ (b[index] ?? 0)
  }

  return difference === 0
}
