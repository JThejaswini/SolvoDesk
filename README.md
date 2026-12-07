# SolvoDesk

A personal workspace for coding-interview preparation. Track problems, schedule revisions with spaced repetition, see your progress on a dashboard, and add a problem by typing a plain sentence.

**Live demo:** https://solvodesk.vercel.app

The backend runs on a free tier and sleeps when idle, so the first request after a pause can take up to a minute.

## Features

- **Authentication:** register, login and logout, using JWT in an httpOnly cookie and bcrypt password hashing
- **Problems:** create, edit and delete problems with difficulty, platform, URL, notes and solved status
- **Tags:** many-to-many relationship; new tags are created automatically
- **Search, filter, sort and pagination:** handled in PostgreSQL, not in the browser
- **Revision system:** log a revision with a confidence rating (1 to 5), the next review date is scheduled automatically, and a "due" list shows what to revise today
- **Dashboard:** totals, difficulty and topic distribution, and activity over the last 30 days, using SQL aggregation
- **AI quick-add:** type a sentence, the Gemini API extracts the fields, you review a pre-filled form, then save

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS, TanStack Query, Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL (Neon), Prisma |
| Validation | Zod |
| AI | Google Gemini API |
| Deployment | Vercel (frontend), Render (backend), Neon (database) |

## Architecture

```mermaid
flowchart LR
  Browser --> Next[Next.js on Vercel]
  Next -- "/api proxy" --> API[Express API on Render]
  API --> Prisma --> DB[(PostgreSQL on Neon)]
  API -- "parse sentence" --> Gemini[Gemini API]
```

## Design decisions

- **User isolation:** every query is scoped by the user ID from the verified token, never from the request body. Asking for another user's record returns a 404.
- **Many-to-many tags:** a `ProblemTag` join table with a composite primary key, so a tag cannot be attached to the same problem twice.
- **Duplicate prevention:** a database unique constraint on `(user, platform, URL)`, plus an application-level check on title and platform, because PostgreSQL treats NULL values as distinct and the constraint alone misses problems without a URL.
- **Revision scheduling:** each revision is a row in its own table, giving a full history. `nextReviewAt` and `lastRevisedAt` are stored on the problem so "what is due today?" is one indexed query. Both writes happen in a single transaction.
- **Dashboard:** aggregation runs in PostgreSQL (`GROUP BY`, `DATE_TRUNC`) and returns everything in one request. Raw queries use parameters, never string concatenation.
- **AI as a proposal, not an action:** the AI endpoint never writes to the database. Its output is validated with Zod and shown as a preview, and saving goes through the normal create endpoint.
- **Cookies in production:** the frontend proxies `/api` to the backend, so the browser sees one domain and the auth cookie stays first-party.
- **Security basics:** Zod validation on all input, helmet, CORS limited to the frontend origin, and rate limits on login and AI endpoints.
- **Deployment note:** the Gemini API restricts access by server region, so the backend is hosted in a supported region.

## Database

Five tables: `User`, `Problem`, `Tag`, `ProblemTag` and `Revision`. They use cascade deletes, composite unique constraints (for example `userId + name` on tags) and indexes on the most common filters.

## Run locally

```bash
# Backend
cd backend
npm install
# create backend/.env with DATABASE_URL, JWT_SECRET, CLIENT_URL, GEMINI_API_KEY, GEMINI_MODEL
npx prisma migrate dev
npm run dev

# Frontend
cd frontend
npm install
# create frontend/.env.local with BACKEND_URL=http://localhost:5000
npm run dev
```

## Known limitations and next steps

- Clearing an optional field (URL or notes) while editing does not remove the old value
- Dashboard charts show only days that have activity, not empty days
- The first review date cannot be chosen manually when flagging a problem
- No automated tests yet
- Planned: job application tracker, notes with full-text search, company preparation, conversational AI commands