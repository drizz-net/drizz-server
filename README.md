# Ashlove Care API

Small Node.js + Express + TypeScript backend for the Ashlove nursing site.

This first setup has **no database**. Dummy records live in `db/*.json`. `GET` reads those files. `POST` writes them.

## What it covers

- Owner sets available dates and times for the week
- Visitors book only those open calendar slots
- Owner posts medical-advice articles
- Visitors comment with an email, like, or share an article
- Visitors register an email so it is stored in JSON

## Setup

```bash
cd "/Users/idrisifeoluwa/Desktop/personnal projects/devops-server"
pnpm install
cp .env.example .env
pnpm dev
```

- API: `http://localhost:4500`
- Health: `http://localhost:4500/health`
- Swagger UI: `http://localhost:4500/docs`
- OpenAPI JSON: `http://localhost:4500/openapi.json`



## Data files

| File | Purpose |
|------|---------|
| `db/availability.json` | Week of dates and bookable times |
| `db/bookings.json` | Consultation requests |
| `db/articles.json` | Published articles |
| `db/comments.json` | Article comments (email required) |
| `db/likes.json` | One like per email per article |
| `db/shares.json` | Share events |
| `db/users.json` | Registered visitor emails |

## Endpoints

| Method | Path | Writes JSON? |
|--------|------|----------------|
| `GET` | `/health` | No |
| `GET` | `/docs` | No |
| `GET` | `/openapi.json` | No |
| `GET` | `/api/availability` | No |
| `GET` | `/api/availability/open` | No |
| `POST` | `/api/availability` | Yes — replaces the week |
| `GET` | `/api/bookings` | No |
| `POST` | `/api/bookings` | Yes — only if the slot is open |
| `GET` | `/api/articles` | No |
| `GET` | `/api/articles/:id` | No |
| `POST` | `/api/articles` | Yes |
| `POST` | `/api/articles/:id/comments` | Yes |
| `POST` | `/api/articles/:id/likes` | Yes |
| `POST` | `/api/articles/:id/shares` | Yes |
| `GET` | `/api/users` | No |
| `POST` | `/api/users` | Yes — stores a unique email |

### Set this week's availability

```bash
curl -X POST http://localhost:4500/api/availability \
  -H "Content-Type: application/json" \
  -d '{
    "weekOf": "2026-12-28",
    "dates": [
      { "date": "2026-12-29", "times": ["09:00", "11:00", "14:00"] },
      { "date": "2026-12-30", "times": ["10:00", "13:00"] }
    ]
  }'
```

### Book an open slot

```bash
curl -X POST http://localhost:4500/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "date": "2026-12-30",
    "time": "10:00",
    "service": "Wellness consultation"
  }'
```

### Post an article

```bash
curl -X POST http://localhost:4500/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Rest after a busy week",
    "summary": "A gentle reminder to pause.",
    "body": "Sleep, water, and a short walk can help you feel steadier. This is general wellness information, not emergency advice."
  }'
```

### Comment, like, or share

```bash
curl -X POST http://localhost:4500/api/articles/art_seed_1/comments \
  -H "Content-Type: application/json" \
  -d '{ "name": "Jane Doe", "email": "jane@example.com", "body": "Helpful, thank you." }'

curl -X POST http://localhost:4500/api/articles/art_seed_1/likes \
  -H "Content-Type: application/json" \
  -d '{ "email": "jane@example.com" }'

curl -X POST http://localhost:4500/api/articles/art_seed_1/shares \
  -H "Content-Type: application/json" \
  -d '{ "email": "jane@example.com" }'
```

### Register a user email

```bash
curl -X POST http://localhost:4500/api/users \
  -H "Content-Type: application/json" \
  -d '{ "email": "ada@example.com" }'
```

## Scripts

| Script | Purpose |
|--------|---------|
| `pnpm dev` | Run the API with reload |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start` | Run the compiled server |
| `pnpm test` | Run Jest API tests against a temp copy of `db/` |
| `pnpm types` | Typecheck without emit |
| `pnpm deploy:local` | Build the Docker image and replace the local container |

## Docker Desktop CD

Use Docker Desktop as a local deploy target. This is the same shape as a remote deploy job: build an image, replace the running container, then check `/health`.

1. Start Docker Desktop.
2. From the repo root:

```bash
pnpm deploy:local
```

3. Open:
   - API: `http://localhost:4500`
   - Health: `http://localhost:4500/health`
   - Docs: `http://localhost:4500/docs`

GitHub-hosted Actions cannot deploy to Docker Desktop on this laptop. The local deploy job runs on your machine. Jenkins can later call the same `pnpm deploy:local` command.

## Render CD

This repo includes `render.yaml`. Render builds with pnpm, starts `pnpm start`, and checks `/health`.

1. Push this repo to GitHub.
2. Open [Render](https://dashboard.render.com) and sign in with GitHub.
3. Click **New > Blueprint**.
4. Select `drizznet/devops-server`.
5. Apply the Blueprint. It creates a free web service named `ashlove-api`.
6. Wait for the first deploy, then open:
   - `https://<your-service>.onrender.com/health`
   - `https://<your-service>.onrender.com/docs`

Auto-deploy is set to **After CI Checks Pass**. A merge to `main` deploys only if the GitHub Actions CI jobs succeed.

If you create the service by hand instead of using the Blueprint:

| Setting | Value |
|---------|--------|
| Runtime | Node |
| Build command | `corepack enable && pnpm install --frozen-lockfile && pnpm build` |
| Start command | `pnpm start` |
| Health check path | `/health` |
| Auto-Deploy | After CI Checks Pass |

Free Render sleeps after 15 idle minutes. JSON writes in `db/` can disappear after a restart or new deploy.
