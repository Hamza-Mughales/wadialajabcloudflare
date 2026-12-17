import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { and, asc, count, desc, eq, like, or } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { applicationFiles, applications, subscribers } from '../db/schema'
import { fieldErrors, jsonError } from '../lib/http'
import { enforceRateLimit } from '../lib/rate-limit'
import { ADMIN_COOKIE, createSessionToken, passwordsMatch, SESSION_TTL_SECONDS, verifySessionToken } from '../lib/session'
import { MAX_FILES, prepareFiles, type PreparedFile } from '../schemas/application'
import { applicationStatuses, applicationUpdateSchema, loginSchema, subscriberUpdateSchema, type ApplicationStatus } from '../schemas/admin'

type Database = ReturnType<typeof drizzle>
type AdminConfig = { email: string; password: string; sessionSecret: string }

const PUBLIC_PATHS = new Set(['/api/admin/login', '/api/admin/logout'])

export const adminRoutes = new Hono<{ Bindings: Env }>()

adminRoutes.use('*', async (c, next) => {
  c.header('Cache-Control', 'private, no-store')
  await next()
})

adminRoutes.use('*', async (c, next) => {
  if (PUBLIC_PATHS.has(new URL(c.req.url).pathname)) {
    return next()
  }

  const config = adminConfig(c.env)

  if (!config) {
    return jsonError(c, 503, 'admin_unconfigured', { message: 'لم يتم إعداد حساب الإدارة.' })
  }

  const token = getCookie(c, ADMIN_COOKIE)

  if (!token || !(await verifySessionToken(token, config.sessionSecret))) {
    return jsonError(c, 401, 'unauthorized', { message: 'يلزم تسجيل الدخول.' })
  }

  return next()
})

adminRoutes.post('/login', async (c) => {
  const config = adminConfig(c.env)

  if (!config) {
    return jsonError(c, 503, 'admin_unconfigured', { message: 'لم يتم إعداد حساب الإدارة.' })
  }

  const limited = await enforceRateLimit(c, 'admin-login')

  if (limited) {
    return limited
  }

  let payload: unknown

  try {
    payload = await c.req.json()
  } catch {
    return jsonError(c, 400, 'invalid_json', { message: 'تعذر قراءة البيانات المرسلة.' })
  }

  const parsed = loginSchema.safeParse(payload)

  if (!parsed.success) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'يرجى تصحيح الحقول التالية.',
      fields: fieldErrors(parsed.error),
    })
  }

  const emailMatches = parsed.data.email.toLowerCase() === config.email.toLowerCase()
  const passwordMatches = passwordsMatch(parsed.data.password, config.password)

  if (!emailMatches || !passwordMatches) {
    return jsonError(c, 401, 'invalid_login', { message: 'البريد أو كلمة المرور غير صحيحة.' })
  }

  const token = await createSessionToken(config.sessionSecret)

  setCookie(c, ADMIN_COOKIE, token, cookieOptions(c))

  return c.json({ ok: true, email: config.email })
})

adminRoutes.post('/logout', (c) => {
  deleteCookie(c, ADMIN_COOKIE, cookieOptions(c))

  return c.json({ ok: true })
})

adminRoutes.get('/me', (c) => {
  const config = adminConfig(c.env)

  return c.json({ ok: true, email: config?.email ?? '' })
})

adminRoutes.get('/stats', async (c) => {
  const db = drizzle(c.env.DB)
  const [applicationCount, pendingCount, subscriberCount, latestApplications] = await Promise.all([
    scalarCount(db.select({ total: count() }).from(applications)),
    scalarCount(db.select({ total: count() }).from(applications).where(eq(applications.status, 'pending'))),
    scalarCount(db.select({ total: count() }).from(subscribers)),
    db
      .select({
        id: applications.id,
        name: applications.name,
        phone: applications.phone,
        status: applications.status,
        createdAt: applications.createdAt,
      })
      .from(applications)
      .orderBy(desc(applications.createdAt), desc(applications.id))
      .limit(5),
  ])

  return c.json({
    ok: true,
    applications: applicationCount,
    pendingApplications: pendingCount,
    subscribers: subscriberCount,
    latestApplications,
  })
})

adminRoutes.get('/applications', async (c) => {
  const statusParam = c.req.query('status')
  let status: ApplicationStatus | undefined

  if (statusParam) {
    if (!applicationStatuses.includes(statusParam as ApplicationStatus)) {
      return jsonError(c, 400, 'validation_failed', { message: 'الحالة غير صالحة.' })
    }

    status = statusParam as ApplicationStatus
  }

  const db = drizzle(c.env.DB)
  const search = searchTerm(c.req.query('q'))
  const pattern = `%${search}%`
  const matched = search ? or(like(applications.name, pattern), like(applications.phone, pattern)) : undefined
  const where = status && matched ? and(eq(applications.status, status), matched) : status ? eq(applications.status, status) : matched
  const rows = await db
    .select({
      id: applications.id,
      name: applications.name,
      phone: applications.phone,
      status: applications.status,
      createdAt: applications.createdAt,
    })
    .from(applications)
    .where(where)
    .orderBy(desc(applications.createdAt), desc(applications.id))
    .limit(200)

  return c.json({ ok: true, applications: rows })
})

adminRoutes.get('/applications/:id', async (c) => {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  const application = await loadApplication(drizzle(c.env.DB), id)

  if (!application) {
    return jsonError(c, 404, 'not_found', { message: 'الطلب غير موجود.' })
  }

  return c.json({ ok: true, application })
})

adminRoutes.patch('/applications/:id', async (c) => {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  let payload: unknown

  try {
    payload = await c.req.json()
  } catch {
    return jsonError(c, 400, 'invalid_json', { message: 'تعذر قراءة البيانات المرسلة.' })
  }

  const parsed = applicationUpdateSchema.safeParse(payload)

  if (!parsed.success) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'يرجى تصحيح الحقول التالية.',
      fields: fieldErrors(parsed.error),
    })
  }

  const db = drizzle(c.env.DB)
  const reviewedAt = new Date().toISOString()

  try {
    const updated = await db
      .update(applications)
      .set({
        name: parsed.data.name,
        phone: parsed.data.phone,
        description: parsed.data.description,
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes,
        reviewedAt,
      })
      .where(eq(applications.id, id))
      .returning({ id: applications.id })

    if (updated.length === 0) {
      return jsonError(c, 404, 'not_found', { message: 'الطلب غير موجود.' })
    }
  } catch (error) {
    console.error('admin_application_update_failed', error)

    return jsonError(c, 500, 'server_error', { message: 'تعذر حفظ التعديلات.' })
  }

  const application = await loadApplication(db, id)

  if (!application) {
    return jsonError(c, 404, 'not_found', { message: 'الطلب غير موجود.' })
  }

  return c.json({ ok: true, application })
})

adminRoutes.delete('/applications/:id', async (c) => {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  const db = drizzle(c.env.DB)
  const files = await db.select().from(applicationFiles).where(eq(applicationFiles.applicationId, id))

  try {
    await Promise.all(files.map(async (file) => c.env.FILES.delete(file.r2Key)))
    const deleted = await db.delete(applications).where(eq(applications.id, id)).returning({ id: applications.id })

    if (deleted.length === 0) {
      return jsonError(c, 404, 'not_found', { message: 'الطلب غير موجود.' })
    }
  } catch (error) {
    console.error('admin_application_delete_failed', error)

    return jsonError(c, 500, 'server_error', { message: 'تعذر حذف الطلب.' })
  }

  return c.json({ ok: true })
})

adminRoutes.post('/applications/:id/files', async (c) => {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  const db = drizzle(c.env.DB)
  const existing = await db
    .select({ id: applications.id })
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1)

  if (existing.length === 0) {
    return jsonError(c, 404, 'not_found', { message: 'الطلب غير موجود.' })
  }

  let body: Record<string, unknown>

  try {
    body = await c.req.parseBody({ all: true })
  } catch {
    return jsonError(c, 400, 'invalid_body', { message: 'تعذر قراءة الملفات.' })
  }

  const incoming = formFiles(body.files)
  const current = await db
    .select({ id: applicationFiles.id })
    .from(applicationFiles)
    .where(eq(applicationFiles.applicationId, id))

  if (incoming.length === 0) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'اختر ملفاً واحداً على الأقل.',
      fields: { files: 'اختر ملفاً واحداً على الأقل.' },
    })
  }

  if (current.length + incoming.length > MAX_FILES) {
    const message = 'يمكن إرفاق 5 ملفات كحد أقصى'

    return jsonError(c, 400, 'validation_failed', { message, fields: { files: message } })
  }

  const prepared = await prepareFiles(incoming)

  if ('error' in prepared) {
    return jsonError(c, 400, 'validation_failed', {
      message: prepared.error,
      fields: { files: prepared.error },
    })
  }

  const storedKeys: string[] = []

  try {
    for (const file of prepared.files) {
      const key = await storeFile(c.env.FILES, id, file)
      storedKeys.push(key)
      await db.insert(applicationFiles).values({
        applicationId: id,
        r2Key: key,
        originalName: file.originalName,
        contentType: file.contentType,
        sizeBytes: file.bytes.byteLength,
      })
    }
  } catch (error) {
    console.error('admin_file_upload_failed', error)
    await Promise.all(storedKeys.map(async (key) => c.env.FILES.delete(key)))
    await Promise.all(storedKeys.map(async (key) => db.delete(applicationFiles).where(eq(applicationFiles.r2Key, key))))

    return jsonError(c, 500, 'server_error', { message: 'تعذر حفظ الملفات.' })
  }

  const application = await loadApplication(db, id)

  if (!application) {
    return jsonError(c, 404, 'not_found', { message: 'الطلب غير موجود.' })
  }

  return c.json({ ok: true, application }, 201)
})

adminRoutes.get('/applications/:id/files/:fileId', async (c) => {
  const id = parseId(c.req.param('id'))
  const fileId = parseId(c.req.param('fileId'))

  if (id === null || fileId === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  const db = drizzle(c.env.DB)
  const rows = await db
    .select()
    .from(applicationFiles)
    .where(and(eq(applicationFiles.id, fileId), eq(applicationFiles.applicationId, id)))
    .limit(1)
  const file = rows[0]

  if (!file) {
    return jsonError(c, 404, 'not_found', { message: 'الملف غير موجود.' })
  }

  const object = await c.env.FILES.get(file.r2Key)

  if (!object) {
    return jsonError(c, 404, 'not_found', { message: 'الملف غير موجود.' })
  }

  const download = c.req.query('download') === '1'
  const inline = !download && (file.contentType === 'application/pdf' || file.contentType.startsWith('image/'))
  const headers = new Headers()
  headers.set('Content-Type', file.contentType)
  headers.set('Content-Length', String(object.size))
  headers.set('Content-Disposition', contentDisposition(file.originalName, !inline))
  headers.set('Cache-Control', 'private, no-store')
  headers.set('X-Content-Type-Options', 'nosniff')

  return new Response(object.body, { headers })
})

adminRoutes.get('/subscribers', async (c) => {
  const db = drizzle(c.env.DB)
  const search = searchTerm(c.req.query('q'))
  const pattern = search ? `%${search}%` : ''
  const matched = search ? or(like(subscribers.name, pattern), like(subscribers.phone, pattern), like(subscribers.email, pattern)) : undefined
  const rows = await db
    .select()
    .from(subscribers)
    .where(matched)
    .orderBy(desc(subscribers.createdAt), desc(subscribers.id))
    .limit(200)

  return c.json({ ok: true, subscribers: rows })
})

adminRoutes.post('/subscribers', async (c) => {
  const payload = await readJson(c)

  if (payload instanceof Response) {
    return payload
  }

  const parsed = subscriberUpdateSchema.safeParse(payload)

  if (!parsed.success) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'يرجى تصحيح الحقول التالية.',
      fields: fieldErrors(parsed.error),
    })
  }

  try {
    const inserted = await drizzle(c.env.DB)
      .insert(subscribers)
      .values({
        name: parsed.data.name,
        phone: parsed.data.phone,
        amount: parsed.data.amount,
        email: parsed.data.email,
      })
      .returning()
    const subscriber = inserted[0]

    if (!subscriber) {
      throw new Error('subscriber_id_missing')
    }

    return c.json({ ok: true, subscriber }, 201)
  } catch (error) {
    console.error('admin_subscriber_insert_failed', error)

    return jsonError(c, 500, 'server_error', { message: 'تعذر حفظ المشترك.' })
  }
})

adminRoutes.get('/subscribers/:id', async (c) => {
  const subscriber = await findSubscriber(c)

  if (subscriber instanceof Response) {
    return subscriber
  }

  return c.json({ ok: true, subscriber })
})

adminRoutes.patch('/subscribers/:id', async (c) => {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  const payload = await readJson(c)

  if (payload instanceof Response) {
    return payload
  }

  const parsed = subscriberUpdateSchema.safeParse(payload)

  if (!parsed.success) {
    return jsonError(c, 400, 'validation_failed', {
      message: 'يرجى تصحيح الحقول التالية.',
      fields: fieldErrors(parsed.error),
    })
  }

  try {
    const updated = await drizzle(c.env.DB)
      .update(subscribers)
      .set({
        name: parsed.data.name,
        phone: parsed.data.phone,
        amount: parsed.data.amount,
        email: parsed.data.email,
      })
      .where(eq(subscribers.id, id))
      .returning()

    if (updated.length === 0) {
      return jsonError(c, 404, 'not_found', { message: 'المشترك غير موجود.' })
    }

    return c.json({ ok: true, subscriber: updated[0] })
  } catch (error) {
    console.error('admin_subscriber_update_failed', error)

    return jsonError(c, 500, 'server_error', { message: 'تعذر حفظ المشترك.' })
  }
})

adminRoutes.delete('/subscribers/:id', async (c) => {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  try {
    const deleted = await drizzle(c.env.DB).delete(subscribers).where(eq(subscribers.id, id)).returning({ id: subscribers.id })

    if (deleted.length === 0) {
      return jsonError(c, 404, 'not_found', { message: 'المشترك غير موجود.' })
    }
  } catch (error) {
    console.error('admin_subscriber_delete_failed', error)

    return jsonError(c, 500, 'server_error', { message: 'تعذر حذف المشترك.' })
  }

  return c.json({ ok: true })
})

adminRoutes.notFound((c) => jsonError(c, 404, 'not_found', { message: 'المسار غير موجود.' }))

function adminConfig(env: Env): AdminConfig | null {
  const email = env.ADMIN_EMAIL?.trim()
  const password = env.ADMIN_PASSWORD ?? ''
  const sessionSecret = env.ADMIN_SESSION_SECRET?.trim() ?? ''

  if (!email || !password || sessionSecret.length < 16) {
    return null
  }

  return { email, password, sessionSecret }
}

function cookieOptions(c: Context) {
  return {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Lax' as const,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  }
}

function parseId(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) {
    return null
  }

  const id = Number(value)

  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function searchTerm(value: string | undefined): string {
  return (value ?? '').replace(/[%_\\]/g, '').trim().slice(0, 100)
}

async function scalarCount(query: Promise<{ total: unknown }[]>): Promise<number> {
  const rows = await query
  const total = Number(rows[0]?.total ?? 0)

  return Number.isFinite(total) ? total : 0
}

async function readJson(c: Context): Promise<unknown | Response> {
  try {
    return await c.req.json()
  } catch {
    return jsonError(c, 400, 'invalid_json', { message: 'تعذر قراءة البيانات المرسلة.' })
  }
}

async function findSubscriber(c: Context<{ Bindings: Env }>): Promise<typeof subscribers.$inferSelect | Response> {
  const id = parseId(c.req.param('id'))

  if (id === null) {
    return jsonError(c, 400, 'validation_failed', { message: 'رقم السجل غير صالح.' })
  }

  const rows = await drizzle(c.env.DB).select().from(subscribers).where(eq(subscribers.id, id)).limit(1)
  const subscriber = rows[0]

  if (!subscriber) {
    return jsonError(c, 404, 'not_found', { message: 'المشترك غير موجود.' })
  }

  return subscriber
}

async function loadApplication(db: Database, id: number) {
  const rows = await db.select().from(applications).where(eq(applications.id, id)).limit(1)
  const application = rows[0]

  if (!application) {
    return null
  }

  const files = await db
    .select({
      id: applicationFiles.id,
      originalName: applicationFiles.originalName,
      contentType: applicationFiles.contentType,
      sizeBytes: applicationFiles.sizeBytes,
      createdAt: applicationFiles.createdAt,
    })
    .from(applicationFiles)
    .where(eq(applicationFiles.applicationId, id))
    .orderBy(asc(applicationFiles.id))

  return {
    id: application.id,
    name: application.name,
    phone: application.phone,
    description: application.description,
    status: application.status,
    adminNotes: application.adminNotes,
    reviewedAt: application.reviewedAt,
    createdAt: application.createdAt,
    files,
  }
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

async function storeFile(bucket: R2Bucket, applicationId: number, file: PreparedFile): Promise<string> {
  const key = `applications/${applicationId}/${crypto.randomUUID()}-${file.originalName}`

  await bucket.put(key, file.bytes, {
    httpMetadata: { contentType: file.contentType },
  })

  return key
}

function contentDisposition(name: string, download: boolean): string {
  const cleaned = name.replace(/[\r\n"]/g, '').slice(0, 120) || 'file'
  const ascii = cleaned.replace(/[^\x20-\x7E]/g, '_')
  const encoded = encodeURIComponent(cleaned)

  return `${download ? 'attachment' : 'inline'}; filename="${ascii}"; filename*=UTF-8''${encoded}`
}
