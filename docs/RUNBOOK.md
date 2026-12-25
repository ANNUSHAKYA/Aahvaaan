# Production Runbook — Aahvaaan (Vow & Vision)

Canonical production origin: `https://www.aahvaaan.com` (`aahvaaan.com` and `aahvaaan.vercel.app` issue permanent 308 redirects to `https://www.aahvaaan.com`).

---

## 1. Environment Variables (Names Only)

Configure in Vercel Project Settings (`Production` & `Preview`):

### Supabase & Auth
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Canonical Site & Support
- `NEXT_PUBLIC_SITE_URL` (`https://www.aahvaaan.com`)
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- `NEXT_PUBLIC_CONTACT_EMAIL`

### Payments (Razorpay)
- `PAYMENTS_ENABLED` (`true` for live/test checkout enforcement, `false` to bypass payment gate during local QA)
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

### Admin, Email & Scheduled Lifecycle
- `ADMIN_USER_ID`
- `CRON_SECRET`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

### Error Monitoring & Source Maps (Sentry)
- `SENTRY_DSN`
- `NEXT_PUBLIC_SENTRY_DSN`
- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `SENTRY_AUTH_TOKEN`
- `SENTRY_RELEASE` / `NEXT_PUBLIC_SENTRY_RELEASE` (optional override; falls back to `VERCEL_GIT_COMMIT_SHA`)

---

## 2. Deploy Steps

1. **Apply pending database migrations**
   - Review files in `supabase/migrations/` (latest: `20261225_0013_production_indexes_and_rate_limits.sql`).
   - Execute any unapplied `.sql` files in the Supabase SQL Editor (all migrations are idempotent).
2. **Pre-flight local build check**
   - Run `npm run build` locally (or via CI) and confirm zero build errors.
3. **Deploy via Git / Vercel**
   - Push to `main`: Vercel triggers a Production deployment automatically and uploads source maps when `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT` are configured.
   - Alternatively deploy via CLI: `vercel deploy --prod`.
4. **Post-deploy smoke verification**
   - `GET https://www.aahvaaan.com/api/health` → expects HTTP `200` with `{"status":"ok","time":"..."}`.
   - `GET https://aahvaaan.com/` and `https://aahvaaan.vercel.app/` → expect HTTP `308` to `https://www.aahvaaan.com/`.
   - Confirm security headers (`Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Content-Security-Policy-Report-Only`) on `GET https://www.aahvaaan.com/`.
   - Open `/templates/mor-pankh`, `/demo`, and `/login` to verify hydration, OAuth redirect, and Sentry reporting (no PII in events).

---

## 3. Rollback Steps

1. **Application Rollback (Vercel Instant Rollback)**
   - In Vercel Dashboard → **Deployments**, locate the last verified `Ready` Production deployment and click **Promote to Production** (or run `vercel rollback` via Vercel CLI).
   - If rolling back in Git is also required: create a revert commit (`git revert <commit-sha>`) and push to `main` (avoid `git push --force`).
2. **Database Rollback**
   - Additive indexes (`idx_*`) and rate-limit tables can remain safely on older code releases.
   - Only drop new objects manually if a schema change directly blocks queries; restore from backup/PITR before any destructive table change.

---

## 4. Razorpay Webhook Setup

1. In Razorpay Dashboard → **Account & Settings → Webhooks → Add New Webhook**:
   - **Webhook URL**: `https://www.aahvaaan.com/api/payments/webhook`
   - **Secret**: Set a strong random string matching `RAZORPAY_WEBHOOK_SECRET` in Vercel (`Production`). Do **not** set the URL itself as the secret.
   - **Active Events**:
     - `payment.captured`
     - `order.paid`
     - `payment.failed`
2. Verify signature verification works: webhook handler (`app/api/payments/webhook/route.ts`) checks `x-razorpay-signature` via HMAC-SHA256 using `crypto.timingSafeEqual` and fulfills orders idempotently by `razorpay_order_id`.

---

## 5. Backup & Restore Steps

1. **Database Backups (Supabase)**
   - Ensure Supabase Daily Backups / Point-in-Time Recovery (PITR) is enabled in **Supabase Dashboard → Database → Backups**.
   - Before major schema migrations, run an ad-hoc logical dump from a secure operator machine:
     ```bash
     pg_dump --format=custom --no-owner --no-privileges "$POSTGRES_URL_NON_POOLING" -f aahvaaan-backup-$(date +%Y%m%d).dump
     ```
2. **Database Restore**
   - Prefer Supabase PITR restore to a new branch/project first, validate counts on `invitations`, `guests`, `rsvps`, and `orders`, then swap or recover targeted rows.
   - For logical dump restore into a staging database:
     ```bash
     pg_restore --no-owner --no-privileges --dbname="$TARGET_DB_URL" aahvaaan-backup-YYYYMMDD.dump
     ```
3. **Media Storage (`invitation-photos`, `invitation-music`)**
   - Never delete Storage buckets in production without exporting object manifests first. Test restores quarterly against a non-production project.

---

## 6. Incident Checklist

- [ ] **Check Health Endpoint**: Hit `GET https://www.aahvaaan.com/api/health`. If `503 degraded`, check Supabase Status & Database CPU/connections.
- [ ] **Inspect Error Monitoring**: Open Sentry (`project` for current `VERCEL_GIT_COMMIT_SHA` release) for stack traces and affected routes; confirm zero PII appears in payloads.
- [ ] **Decide Rollback vs Hotfix**: If a regression followed a deploy in the last 60 minutes, immediately **Promote previous deployment** in Vercel first, then diagnose offline.
- [ ] **Check Payment Flow**: Verify `PAYMENTS_ENABLED`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and Razorpay webhook delivery logs for failed deliveries; manually reconcile any captured payment in `/admin`.
- [ ] **Check Auth / Rate Limits**: Confirm Supabase Auth URLs (`https://www.aahvaaan.com/**`), Google OAuth status, and `api_rate_limits` / `rsvp_rate_limits` RPC behavior if users report unexpected `429` or `401` errors.
- [ ] **Post-Incident Follow-up**: Document timeline, root cause, affected count, and preventive regression test/index before closing.
