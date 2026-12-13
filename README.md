# صندوق وادي العجب — Cloudflare

Arabic charity site for Wadi Al-Ajab, rebuilt as one Cloudflare Worker. Vue serves the public pages. Hono handles the two public forms. D1 stores submissions. R2 stores medical documents. The original Laravel application lives beside this folder at `../wadialajab` and is unchanged.

## What this replaces

| Kept | Rewritten | Not carried over |
| --- | --- | --- |
| Home, apply, join, and both success pages | Blade views → Vue 3 | Filament admin, users, roles, and permissions |
| Arabic RTL layout, branding, bank and Jaib details | Laravel controllers → Hono | Mock monthly SMS reminders |
| Subscriber fields: name, phone, amount, email | SQLite → D1 + Drizzle | Laravel sessions, cache, and queues |
| Medical request fields and JPG/PNG/PDF uploads | Local private files → private R2 | Language switcher (the public site was already Arabic only) |
| Existing URLs: `/`, `/apply`, `/join`, success pages | | `/welcome` (Laravel placeholder) |

There is no public way to list registrations. Staff read them with Wrangler, as described below. That replaces the Filament review screen without adding a new admin app.

The monthly amount must be at least 1. The old server allowed 0, while the form already required 1. Uploads are limited to 5 files, 5 MB each. The old page text said 10 MB, but Laravel rejected anything over 5 MB.

There were no duplicate-registration rules. The same person can submit again.

## Requirements

- Node.js 22.12 or newer
- A Cloudflare account for deployment

## Local setup

```bash
cd wadialajabcloudflare
npm install
cp .env.example .env
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

`.env` holds the public Turnstile site key. `.dev.vars` holds the Worker secret. Both examples use Cloudflare’s published test keys, which always pass. Do not commit real keys.

Open the URL Vite prints (usually `http://localhost:5173`).

## Scripts

```bash
npm run dev         # Vite + local Worker, D1, and R2
npm run build       # Typecheck and production build
npm run preview     # Preview the production build
npm run typecheck
npm run lint
npm run test
npm run deploy      # Build, then wrangler deploy
npm run db:migrate:local
npm run db:migrate:remote
npm run cf-typegen  # Regenerate worker-configuration.d.ts
```

## API

Both endpoints are same-origin. There is no CORS setup and no read API.

`POST /api/subscribers` JSON:

```json
{
  "name": "أحمد علي",
  "phone": "777111222",
  "amount": 1000,
  "email": "",
  "turnstileToken": "..."
}
```

`POST /api/applications` multipart fields: `name`, `phone`, `description`, `turnstileToken`, and optional `files`.

Success is `{ "ok": true }` with status 201. Failures look like:

```json
{ "ok": false, "error": "validation_failed", "message": "...", "fields": { "phone": "..." } }
```

| Status | Meaning |
| --- | --- |
| 400 | Invalid input or Turnstile failure |
| 429 | More than 5 submissions per minute per IP per form, per Cloudflare location |
| 500 | Database or file storage failed. The response does not include the internal error |

A hidden `company` field must stay empty. If it is filled, the API returns success and stores nothing.

## Database

Schema: `migrations/0001_init.sql`. Drizzle models: `worker/db/schema.ts`.

Apply locally:

```bash
npm run db:migrate:local
```

Create the production database once, put the printed id into `wrangler.jsonc` under `d1_databases[0].database_id`, then apply:

```bash
npx wrangler d1 create wadialajab
npm run db:migrate:remote
```

The placeholder id `00000000-0000-0000-0000-000000000000` is only for local development.

### Read submissions

```bash
npx wrangler d1 execute wadialajab --remote --command "SELECT id, name, phone, amount, email, created_at FROM subscribers ORDER BY id DESC LIMIT 50;"
npx wrangler d1 execute wadialajab --remote --command "SELECT id, name, phone, status, created_at FROM applications ORDER BY id DESC LIMIT 50;"
npx wrangler d1 execute wadialajab --remote --command "SELECT application_id, r2_key, original_name, content_type, size_bytes FROM application_files ORDER BY id DESC LIMIT 50;"
```

Update a case status with one of: `pending`, `under_review`, `approved`, `rejected`, `completed`.

```bash
npx wrangler d1 execute wadialajab --remote --command "UPDATE applications SET status = 'under_review' WHERE id = 1;"
```

Download a private document:

```bash
npx wrangler r2 object get wadialajab-applications/applications/1/<file-key> --file ./case.pdf --remote
```

### Backup and restore

Export production D1:

```bash
npx wrangler d1 export wadialajab --remote --output ./backup.sql
```

Restore into another D1 database (this overwrites that database’s tables):

```bash
npx wrangler d1 execute wadialajab --remote --file ./backup.sql
```

List and download R2 objects:

```bash
npx wrangler r2 object list wadialajab-applications --remote
npx wrangler r2 object get wadialajab-applications/<key> --file ./backup-file --remote
```

The Laravel SQLite file, if present at `../wadialajab/database/database.sqlite`, is not modified. Old rows are not imported. Copy them with the export above only if you decide they are worth keeping.

## Cloudflare resources

Before the first production deploy:

```bash
npx wrangler login
npx wrangler d1 create wadialajab
npx wrangler r2 bucket create wadialajab-applications
npx wrangler secret put TURNSTILE_SECRET_KEY
```

Create a Turnstile widget for `wadialajab.org` in the Cloudflare dashboard. Put the site key in `.env` as `VITE_TURNSTILE_SITE_KEY` before `npm run build`. Put the secret in the Worker secret above. The site key is public. The secret is not.

Set the real D1 id in `wrangler.jsonc`, run `npm run db:migrate:remote`, then:

```bash
npm run deploy
```

Rate limiting uses the Workers Rate Limiting binding (`REGISTRATION_LIMITER`, 5 requests / 60 seconds). It is included with Workers and is approximate per Cloudflare location.

### Domain

Frontend and API stay on one origin so the browser does not need CORS.

1. Deploy the Worker.
2. In the Cloudflare dashboard, open the Worker → Settings → Domains & Routes.
3. Add `wadialajab.org` and `www.wadialajab.org` if you use www.
4. Leave `api.wadialajab.org` unused. `/api/*` is already on the same host.
5. Confirm the DNS records are proxied (orange cloud) and HTTPS is automatic.

Do this only when you are ready to replace whatever currently answers on `wadialajab.org`.

## Project layout

```text
src/          Vue pages, layout, and styles
worker/       Hono routes, Zod schemas, Drizzle models
migrations/   D1 SQL
public/       Logos, robots.txt, sitemap.xml
```

Static page content is in the Vue files. It is not loaded from the API.
