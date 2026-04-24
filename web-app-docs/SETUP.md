# Setup Guide

Complete installation instructions for the Load Forecasting platform — local dev, testing, and cloud deployment.

---

## 1. Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 18.17 LTS or 20.x | Required for Next.js 14 |
| Yarn | 1.22+ | **Do not use npm** (breaks `yarn.lock`) |
| PostgreSQL | 14+ | Or use hosted (Neon, Supabase, Abacus.AI) |
| Git | 2.30+ | |
| Python | 3.10+ | Only needed to retrain models |
| OpenSSL | any | For `NEXTAUTH_SECRET` generation |

---

## 2. Clone & Install

```bash
git clone https://github.com/AhmedAlsudairy/load--forcasting-nama-.git
cd load--forcasting-nama-/nextjs_space
yarn install
```

---

## 3. Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# === DATABASE ===
DATABASE_URL="postgresql://USER:PASS@HOST:5432/DB_NAME?schema=public"

# === AUTH ===
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="http://localhost:3000"

# === CLOUD STORAGE (optional, for CSV uploads) ===
AWS_BUCKET_NAME="load-forecasting-data"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."

# === ABACUS.AI (optional, for LLM-powered insights) ===
ABACUSAI_API_KEY="..."
```

---

## 4. Database Setup

### Local PostgreSQL (recommended for dev)

```bash
# macOS
brew install postgresql
brew services start postgresql
psql postgres -c "CREATE DATABASE load_forecasting;"
psql postgres -c "CREATE USER forecast_user WITH PASSWORD 'changeme';"
psql postgres -c "GRANT ALL ON DATABASE load_forecasting TO forecast_user;"

# Ubuntu / Debian
sudo apt-get install postgresql postgresql-contrib
sudo -u postgres createdb load_forecasting
sudo -u postgres createuser forecast_user -P
sudo -u postgres psql -c "GRANT ALL ON DATABASE load_forecasting TO forecast_user;"
```

Update `DATABASE_URL` in `.env`.

### Hosted alternatives (no install)

- **Neon.tech** — free tier, serverless Postgres
- **Supabase** — includes auth if needed
- **Railway / Render** — one-click Postgres

---

## 5. Generate Prisma Client & Migrate

```bash
cd nextjs_space
yarn prisma generate
yarn prisma db push   # syncs schema; creates tables
```

For production, use **migrations** instead:

```bash
yarn prisma migrate dev --name init
```

---

## 6. Seed Sample Data

```bash
yarn prisma db seed
```

This runs `scripts/safe-seed.ts` (idempotent — safe to run multiple times). It creates:

- A demo admin user (check console output for credentials)
- Synthetic historical load records
- Model metric benchmarks
- Feature importance samples

---

## 7. Run Dev Server

```bash
yarn dev
```

→ Open **http://localhost:3000**

---

## 8. Production Build

```bash
yarn build
yarn start
```

Or build with custom options:

```bash
NEXT_OUTPUT_MODE=standalone yarn build
node .next/standalone/server.js
```

---

## 9. Cloud Deployment

### Option A — Vercel (easiest)

1. Push repo to GitHub (already done if you're here).
2. Import project at https://vercel.com/new.
3. Select `nextjs_space` as the **Root Directory**.
4. Add all `.env` variables under **Environment Variables**.
5. Deploy. Vercel auto-detects Next.js.

### Option B — Docker (self-hosted)

Create `Dockerfile` (not included by default):

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY nextjs_space/package.json nextjs_space/yarn.lock ./
RUN yarn install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY nextjs_space/ .
RUN yarn build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
CMD ["yarn", "start"]
```

```bash
docker build -t load-forecasting .
docker run -p 3000:3000 --env-file .env load-forecasting
```

### Option C — Abacus.AI (current)

The app is already deployed at **https://ml-app.abacusai.app**. To redeploy from local changes, use the Abacus.AI internal checkpoint system.

---

## 10. Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| `prisma: command not found` | Yarn deps not installed | `yarn install` |
| `Environment variable not found: DATABASE_URL` | `.env` not loaded | Check `.env` exists & restart dev server |
| Dark text on dark buttons | Tailwind not built | Delete `.next/` and rebuild |
| Hydration mismatch | Server/client divergence | Wrap dynamic content in `'use client'` boundary |
| `ECONNREFUSED` on `/api/*` | DB unreachable | Verify Postgres is running, check `DATABASE_URL` |
| Images not loading | Wrong `next.config.js` domains | Add image host to `images.domains` |
| `NEXTAUTH_URL` mismatch | Env not set for preview | Set in deployment UI |

---

## 11. Testing

```bash
# Type check
yarn tsc --noEmit

# Lint
yarn lint

# Build (catches most issues)
yarn build
```

See `docs/MODEL.md` for retraining the ML models.
