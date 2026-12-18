# Database & Environment Configuration Guide

## 1. Database (SQLite via `better-sqlite3`)
No database server is required. The file `backend/data/tasks.db` is created automatically.

```bash
cd backend
npm install
npm run init-db
```

Expected output (proof of successful initialisation):

```
Database initialised successfully
  file  : data/tasks.db
  tables: users, tasks
  rows  : users=0, tasks=0
```

### Schema
| Table | Columns |
|-------|---------|
| `users` | `id` PK, `name`, `email` UNIQUE, `password_hash` (bcrypt), `created_at` |
| `tasks` | `id` PK, `user_id` FK → users (ON DELETE CASCADE), `title`, `description`, `due_date`, `is_completed`, `created_at`, `updated_at` |

Every task query filters by `user_id`, so users can only see and change their own tasks.

## 2. Environment variables (`backend/.env`)
Copy the template and edit it:

```bash
# macOS / Linux / Git Bash
cp backend/.env.example backend/.env
# Windows CMD
copy backend\.env.example backend\.env
```

| Variable | Purpose | Example |
|----------|---------|---------|
| `PORT` | API port | `5000` |
| `JWT_SECRET` | **Required.** Key used to sign/verify tokens (HS256). The server refuses to start if it is missing or still the placeholder. | 96 hex chars |
| `JWT_EXPIRES_IN` | Token lifetime | `2h` |
| `DB_PATH` | SQLite file location | `./data/tasks.db` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the output as `JWT_SECRET`. **Never commit `.env`** (it is in `.gitignore`).

## 3. Verify the token validation works
```bash
curl -i http://localhost:5000/api/tasks            # -> 401 Unauthorized (no token)
```
Sign up / log in through the UI (or `POST /api/auth/login`), then send `Authorization: Bearer <token>`.
