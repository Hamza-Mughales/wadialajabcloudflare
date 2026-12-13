import type { Context } from 'hono'
import { clientIp, jsonError } from './http'

export async function enforceRateLimit(c: Context<{ Bindings: Env }>, action: string): Promise<Response | null> {
  const { success } = await c.env.REGISTRATION_LIMITER.limit({ key: `${clientIp(c)}:${action}` })

  if (!success) {
    return jsonError(c, 429, 'rate_limited', {
      message: 'محاولات كثيرة. انتظر دقيقة ثم أعد الإرسال.',
    })
  }

  return null
}
