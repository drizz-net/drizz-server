# Ashlove Care API

Small Node.js + Express + TypeScript backend for the Ashlove nursing site.

This first setup has **no database**. Dummy records live in `db/*.json`. `GET` reads those files. `POST` writes them.

## What it covers

- Owner sets available dates and times for the week
- Visitors book only those open calendar slots
- Owner posts medical-advice articles
- Visitors comment with an email, like, or share an article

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

Use **Try it out** in Swagger UI to send requests against the running server.

## Data files

| File | Purpose |
|------|---------|
| `db/availability.json` | Week of dates and bookable times |
| `db/bookings.json` | Consultation requests |
| `db/articles.json` | Published articles |
| `db/comments.json` | Article comments (email required) |
| `db/likes.json` | One like per email per article |
| `db/shares.json` | Share events |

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

## Scripts

| Script | Purpose |
|--------|---------|
| `pnpm dev` | Run the API with reload |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start` | Run the compiled server |
| `pnpm test` | Run Jest API tests against a temp copy of `db/` |
| `pnpm types` | Typecheck without emit |
