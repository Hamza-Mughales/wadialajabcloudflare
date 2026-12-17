import { Hono } from 'hono'
import { adminRoutes } from './routes/admin'
import { applicationRoutes } from './routes/applications'
import { subscriberRoutes } from './routes/subscribers'

const app = new Hono<{ Bindings: Env }>()

app.onError((error, c) => {
  console.error('unhandled_error', error)

  return c.json(
    {
      ok: false,
      error: 'server_error',
      message: 'حدث خطأ غير متوقع. حاول مرة أخرى بعد قليل.',
    },
    500,
  )
})

app.route('/api/subscribers', subscriberRoutes)
app.route('/api/applications', applicationRoutes)
app.route('/api/admin', adminRoutes)

app.all('/api/*', (c) => {
  return c.json(
    {
      ok: false,
      error: 'not_found',
      message: 'المسار غير موجود.',
    },
    404,
  )
})

export default app
