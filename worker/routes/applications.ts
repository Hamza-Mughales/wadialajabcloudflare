import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { applicationFiles, applications } from '../db/schema'
import { clientIp, fieldErrors, isHoneypotFilled, jsonError } from '../lib/http'
import { enforceRateLimit } from '../lib/rate-limit'
import { verifyTurnstile } from '../lib/turnstile'
import { applicationFieldsSchema, prepareFiles, type PreparedFile } from '../schemas/application'

export const applicationRoutes = new Hono<{ Bindings: Env }>()

function formText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    return value
  }

  if (Array.isArray(value)) {
    const first = value.find((item) => typeof item === 'string')

    return typeof first === 'string' ? first : undefined
  }

  return undefined
}

function formFiles(value: unknown): File[] {
  if (value instanceof File) {
    return value.size === 0 && value.name === '' ? [] : [value]
  }

  if (Array.isArray(value)) {
    return value.filter((item): item is File => item instanceof File && !(item.size === 0 && item.name === ''))
  }

  return []
}

applicationRoutes.post('/', async (c) => {
  const limited = await enforceRateLimit(c, 'applications')

  if (limited) {
    return limited
  }

  let body: Record<string, unknown>

  try {
    body = await c.req.parseBody({ all: true })
  } catch {
    return jsonError(c, 400, 'invalid_body', { message: 'تعذر قراءة الطلب.' })
  }

  const parsed = applicationFieldsSchema.safeParse({
    name: formText(body.name),
    phone: formText(body.phone),
    description: formText(body.description),
    turnstileToken: formText(body.turnstileToken),
    company: formText(body.company),
  })

  if (!parsed.success) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'يرجى تصحيح الأخطاء التالية.',
      fields: fieldErrors(parsed.error),
    })
  }

  if (isHoneypotFilled(parsed.data.company)) {
    return c.json({ ok: true })
  }

  const prepared = await prepareFiles(formFiles(body.files))

  if ('error' in prepared) {
    return jsonError(c, 400, 'validation_failed', {
      message: prepared.error,
      fields: { files: prepared.error },
    })
  }

  const human = await verifyTurnstile(parsed.data.turnstileToken, c.env.TURNSTILE_SECRET_KEY, clientIp(c))

  if (!human) {
    return jsonError(c, 400, 'turnstile_failed', {
      message: 'تعذر التحقق. أعد المحاولة.',
    })
  }

  const db = drizzle(c.env.DB)
  let applicationId: number | null = null
  const storedKeys: string[] = []

  try {
    const inserted = await db
      .insert(applications)
      .values({
        name: parsed.data.name,
        phone: parsed.data.phone,
        description: parsed.data.description,
        status: 'pending',
      })
      .returning({ id: applications.id })

    applicationId = inserted[0]?.id ?? null

    if (applicationId === null) {
      throw new Error('application_id_missing')
    }

    for (const file of prepared.files) {
      const key = await storeFile(c.env.FILES, applicationId, file)
      storedKeys.push(key)

      await db.insert(applicationFiles).values({
        applicationId,
        r2Key: key,
        originalName: file.originalName,
        contentType: file.contentType,
        sizeBytes: file.bytes.byteLength,
      })
    }
  } catch (error) {
    console.error('application_insert_failed', error)
    await rollbackApplication(c.env, db, applicationId, storedKeys)

    return jsonError(c, 500, 'server_error', {
      message: 'تعذر حفظ الطلب. حاول مرة أخرى بعد قليل.',
    })
  }

  return c.json({ ok: true }, 201)
})

async function storeFile(bucket: R2Bucket, applicationId: number, file: PreparedFile): Promise<string> {
  const key = `applications/${applicationId}/${crypto.randomUUID()}-${file.originalName}`

  await bucket.put(key, file.bytes, {
    httpMetadata: { contentType: file.contentType },
  })

  return key
}

async function rollbackApplication(
  env: Env,
  db: ReturnType<typeof drizzle>,
  applicationId: number | null,
  storedKeys: string[],
): Promise<void> {
  try {
    await Promise.all(storedKeys.map(async (key) => env.FILES.delete(key)))

    if (applicationId === null) {
      return
    }

    await db.delete(applicationFiles).where(eq(applicationFiles.applicationId, applicationId))
    await db.delete(applications).where(eq(applications.id, applicationId))
  } catch (error) {
    console.error('application_rollback_failed', error)
  }
}
