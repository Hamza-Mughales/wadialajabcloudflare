import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { subscribers } from '../db/schema'
import { clientIp, fieldErrors, isHoneypotFilled, jsonError } from '../lib/http'
import { enforceRateLimit } from '../lib/rate-limit'
import { verifyTurnstile } from '../lib/turnstile'
import { subscriberSchema } from '../schemas/subscriber'

export const subscriberRoutes = new Hono<{ Bindings: Env }>()

subscriberRoutes.post('/', async (c) => {
  const limited = await enforceRateLimit(c, 'subscribers')

  if (limited) {
    return limited
  }

  let payload: unknown

  try {
    payload = await c.req.json()
  } catch {
    return jsonError(c, 400, 'invalid_json', { message: 'تعذر قراءة البيانات المرسلة.' })
  }

  const parsed = subscriberSchema.safeParse(payload)

  if (!parsed.success) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'يرجى تصحيح الحقول التالية.',
      fields: fieldErrors(parsed.error),
    })
  }

  if (isHoneypotFilled(parsed.data.company)) {
    return c.json({ ok: true })
  }

  const human = await verifyTurnstile(parsed.data.turnstileToken, c.env.TURNSTILE_SECRET_KEY, clientIp(c))

  if (!human) {
    return jsonError(c, 400, 'turnstile_failed', {
      message: 'تعذر التحقق. أعد المحاولة.',
    })
  }

  try {
    const db = drizzle(c.env.DB)

    await db.insert(subscribers).values({
      name: parsed.data.name,
      phone: parsed.data.phone,
      amount: parsed.data.amount,
      email: parsed.data.email,
    })
  } catch (error) {
    console.error('subscriber_insert_failed', error)

    return jsonError(c, 500, 'server_error', {
      message: 'تعذر حفظ التسجيل. حاول مرة أخرى بعد قليل.',
    })
  }

  return c.json({ ok: true }, 201)
})
