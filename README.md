# Frameday — Event Photo Sharing via QR Code

A mobile-first web app for collecting photos at events. The organizer signs in,
creates an event, and gets a **QR code**; guests scan it, take or pick photos,
and upload them straight from their phone — **no app, no account for guests**.
Everything lands in one **live shared gallery** that everyone can browse, filter,
and download.

Built around a small marketing site (landing, pricing, about, book-a-demo,
account) plus the live event app.

> Portfolio piece for an Upwork brief: _"a simple website for an event where
> guests scan a QR code and upload photos … include a shared gallery where all
> uploaded photos can be viewed."_

## Demo

[![Watch the Frameday walkthrough](demo/frameday-poster.jpg)](demo/frameday-walkthrough.mp4)

▶️ **[Watch the full walkthrough](demo/frameday-walkthrough.mp4)** (~1 min) — sign
up, create an event, scan-to-upload as a guest, browse the live gallery with
name/tag filtering and lightbox, download-all as a zip, and organizer photo
moderation.

## Features

- **Organizer accounts** — email/password auth (scrypt-hashed, httpOnly session
  cookie). An account is required to create and manage events; guests need none.
- **One-tap event creation** — name it, get a QR code + shareable gallery link
  instantly.
- **QR + camera upload flow** — guests scan, then `📷 Take photo` (rear camera via
  `capture="environment"`) or `🖼️ Choose photos` (multi-select), with thumbnails,
  per-batch upload progress, an optional name, and optional **tags**.
- **Live shared gallery** — responsive masonry that polls for new uploads, with a
  keyboard-navigable lightbox and per-photo download.
- **View by name & tag** — filter the gallery by who uploaded or by tag; tap a
  tag in the lightbox to filter instantly.
- **Download all (or filtered)** — stream a `.zip` of every full-size photo, or
  just the current name/tag selection, with friendly filenames.
- **Frameday Cloud storage** — photos live in **Cloudflare R2** with a dedicated
  key-prefix "folder" per event (`events/<eventId>/…`). A local-filesystem
  fallback keeps the app running with zero config in development.
- **Server-side image pipeline** — `sharp` auto-rotates by EXIF, strips
  GPS/metadata, re-encodes the full image, and generates a small WebP thumbnail.
- **Organizer moderation** — each event issues a secret organizer key (saved on
  the creator's device) that authorizes photo removal; guests can only add.
- **Full site** — landing, `/events` (your events, saved on-device), `/pricing`,
  `/about`, `/book` (demo request), `/account` (stub), with a shared nav + footer.

## Architecture

```
 Organizer ──create──▶ POST /api/events ─▶ events row + organizer key
                                              │
 QR code (→ /event/<id>/upload)               │
                                              ▼
 Guest phone ──multipart──▶ POST /api/events/<id>/photos
        sharp: rotate → strip EXIF → JPEG + WebP thumb
                          │
                 StorageProvider.store()
              ┌───────────┴───────────┐
        r2Provider              localProvider
   Cloudflare R2 bucket      data/uploads/<id>/  (dev fallback)
   events/<id>/<photo>.jpg
                          │  (metadata + tags → SQLite, both backends)
                          ▼
 Anyone ──poll──▶ GET /api/events/<id> ──▶ live gallery (filter by name/tag)
            img  ◀── GET /api/photos/<id>?size=thumb|full  (proxied via provider)
            zip  ◀── GET /api/events/<id>/download[?uploader=|tag=]
```

Storage sits behind a `StorageProvider` interface (`lib/storage/`). The active
backend is chosen by config — R2 when its env vars are present, otherwise the
local fallback — and recorded per event, so any mix keeps working. Metadata,
tags, filtering and download-all live in SQLite and are backend-agnostic, so
adding another provider (S3, GCS, …) is one more file.

- **Framework:** Next.js (App Router) — React UI + Node route handlers.
- **Auth:** custom email/password — `node:crypto` scrypt hashing, session table +
  httpOnly cookie (`lib/auth.ts`). Event creation is gated; events belong to a user.
- **Storage:** Cloudflare R2 via `@aws-sdk/client-s3` (S3-compatible); local FS fallback.
- **Metadata:** `better-sqlite3` (WAL, lazy-opened, auto-migrating).
- **Images:** `sharp`. **Zip:** `archiver` (streamed). **QR:** `qrcode`.
- **Styling:** Tailwind CSS v4, dark theme, mobile-first.

### Pages

| Path | Purpose |
| --- | --- |
| `/` | Marketing landing + create event |
| `/events` | Your events (saved on this device) + create |
| `/pricing` · `/about` · `/book` · `/account` | Marketing / demo pages |
| `/event/[id]` | Read-only shared gallery, filter, download |
| `/event/[id]/upload` | Guest camera/library upload + tags |
| `/event/[id]/manage` | Organizer: QR, share link, gallery with delete |

### API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` · `/login` · `/logout` | Account auth (sets session cookie) |
| `GET` | `/api/auth/me` | Current signed-in user (or null) |
| `POST` | `/api/events` | Create an event (**requires auth**) |
| `GET` | `/api/events/[id]` | Event metadata + photos + name/tag facets |
| `POST` | `/api/events/[id]/photos` | Upload one or more images (multipart) |
| `GET` | `/api/events/[id]/download[?uploader=&tag=]` | Zip of full images |
| `GET` | `/api/photos/[id]?size=thumb\|full` | Serve an image |
| `DELETE` | `/api/photos/[id]` | Remove a photo (needs `x-organizer-key`) |

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Runs immediately with the local-filesystem fallback (uploads + DB under `data/`,
git-ignored). Create an event, open the manage page on a laptop, and scan the QR
with your phone (same network) to try the real guest flow.

## Cloudflare R2 (production storage)

1. Cloudflare dashboard → **R2** → create a bucket (e.g. `frameday`).
2. **Manage R2 API Tokens** → create an Access Key → note the Access Key ID and
   Secret Access Key, plus your Account ID.
3. Copy `.env.example` to `.env.local` and fill in `R2_ACCOUNT_ID`,
   `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.

With those set, new events store photos in R2 (`events/<eventId>/…`); without
them, the app uses the local fallback. Images are always served through the app
(`/api/photos/[id]`), so the bucket can stay private.

## Production deployment

The app builds to a self-contained server (`output: "standalone"`) and runs as a
single long-lived Node process (SQLite + storage), so it deploys to any
container host or VM.

### Docker

```bash
docker build -t frameday .
docker run -p 3000:3000 \
  -e R2_ACCOUNT_ID=… -e R2_ACCESS_KEY_ID=… \
  -e R2_SECRET_ACCESS_KEY=… -e R2_BUCKET=… \
  -v frameday-data:/app/data \
  frameday
```

The `/app/data` volume persists the SQLite database (and any local-fallback
uploads). With the four `R2_*` vars set, photos go to Cloudflare R2 instead and
the volume only holds the database.

### Environment

| Var | Required | Purpose |
| --- | --- | --- |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Recommended in prod | Cloudflare R2 storage. **All four or none** — partial config fails fast at startup. Omit to use the local-disk fallback (ephemeral on most hosts). |
| `NODE_ENV=production` | Yes (set by `npm start` / Docker) | Enables secure session cookies, HSTS, and stricter CSP. |

> **Never commit real secrets.** `.env` is git-ignored; use `.env.example` as
> the template. If a key ever leaks, rotate it in the Cloudflare dashboard.

### Operational hardening

- **Security headers** — CSP, HSTS (prod), `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`,
  and `poweredByHeader` disabled (`next.config.ts`).
- **Rate limiting** — in-memory per-IP limits on login (10 / 5 min), signup
  (5 / hr), uploads (60 / 5 min), and per-account event creation (20 / hr).
  Swap the Map in `lib/rateLimit.ts` for Redis if you run multiple instances.
- **Upload abuse limits** — ≤ 30 files/request, 25 MB/file, 2000 photos/event,
  and a sharp pixel-count cap to reject decompression bombs.
- **Health check** — `GET /api/health` verifies DB connectivity (used by the
  Docker `HEALTHCHECK`); returns `503` on failure.
- **Sessions** — httpOnly, `secure` in production, `SameSite=Lax`; expired rows
  are swept on each new login.

### Scaling notes

SQLite + an in-memory rate limiter mean the app runs as **one instance**. To go
horizontal: move metadata to Postgres (the `lib/storage` + DB layer is already
abstracted), and the rate limiter to Redis.

## Notes & trade-offs

- The gallery uses lightweight polling; a WebSocket/SSE feed would be the next
  step for instant updates.
- Guests reach galleries by link/QR (unguessable ids), not auth — the right model
  for "anyone at the party can join." Organizers authenticate; events are owned by
  the account that created them.
