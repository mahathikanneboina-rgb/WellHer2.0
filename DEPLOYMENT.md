# WellHer Deployment Checklist

WellHer (`frontend/`) is a Next.js App Router application (Turbopack, MongoDB Atlas, Auth.js v5, optional SMTP & xAI Grok AI).

## 1. Hosting Setup (Vercel Recommended)
- Import `https://github.com/pravallikakolagani/WellHer2.0.git` into Vercel.
- Set **Root Directory** to `frontend`.
- Framework Preset: **Next.js** (auto-detected).
- Build Command: `npm run build`
- Install Command: `npm install`

## 2. Required Environment Variables
Set these in Vercel Project Settings → Environment Variables (never commit `.env.local`!):

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string (ensure Network Access allows deployment IPs) |
| `AUTH_SECRET` | Yes | Strong random secret (`npx auth secret` or 32 random bytes base64) |
| `AUTH_URL` | Yes | Public production URL (e.g., `https://your-app.vercel.app`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Same public URL used for email verification & reset links |
| `EMAIL_SERVER_HOST` | Optional | SMTP host (e.g., `smtp.gmail.com`) for signup & password-reset emails |
| `EMAIL_SERVER_PORT` | Optional | SMTP port (e.g., `587`) |
| `EMAIL_SERVER_USER` | Optional | SMTP username / Gmail address |
| `EMAIL_SERVER_PASSWORD` | Optional | SMTP app password (never commit) |
| `EMAIL_FROM` | Optional | Sender header (e.g., `WellHer <no-reply@yourdomain.com>`) |
| `GROQ_API_KEY` | Optional | Server-only Groq API key from console.groq.com (free tier; AI Food Scanner & Waste Reduction fall back gracefully when unset) |
| `GROQ_MODEL` | Optional | Override default Groq text model (`llama-3.3-70b-versatile`) |
| `GROQ_VISION_MODEL` | Optional | Override default Groq vision model (`meta-llama/llama-4-scout-17b-16e-instruct`) |

## 3. Pre-Launch Verification
1. Run `npm run build` inside `frontend/` and confirm zero TypeScript or route errors.
2. Confirm MongoDB Atlas cluster is reachable from production.
3. Verify unauthenticated calls to private APIs (`/api/nutritech/*`, `/api/nutriher/*`, `/api/femtech/*`, `/api/users/*`) return `401`.
4. Verify signup, email verification, login, password reset, and account deletion cascade cleanly remove all user-owned records.
5. Check responsive layouts on mobile and desktop (`/` · `/dashboard` · `/nutritech` · `/nutritech/meal-planner` · `/femtech` · `/mentalwellbeing`).
