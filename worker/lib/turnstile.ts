type TurnstileResult = { success: boolean }

export async function verifyTurnstile(token: string, secret: string, ip: string): Promise<boolean> {
  if (!secret) {
    return false
  }

  const body = new URLSearchParams({
    secret,
    response: token,
    remoteip: ip,
  })

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!response.ok) {
    return false
  }

  const result = (await response.json()) as TurnstileResult

  return result.success === true
}
