# TaskFlow — Full-Stack Task Manager (React + Express + SQLite + JWT)

```
/backend   Express REST API, SQLite, JWT auth, zod validation, API tests
/frontend  React (Vite) SPA: login/signup, protected dashboard, CRUD UI
/docs      Database & environment guide, screenshots
```

## Requirements
Node.js 18+ (tested on 22) and npm.

## Quick start (two terminals)

```bash
# 0) from the project root
npm run install:all                 # installs backend + frontend dependencies

# 1) configure backend env (see docs/DATABASE_AND_ENV.md)
cp backend/.env.example backend/.env          # Windows: copy backend\.env.example backend\.env
# open backend/.env and set JWT_SECRET (node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")

# 2) create the database
npm run init-db

# 3) Terminal A - API  (http://localhost:5000)
npm run start:backend

# 4) Terminal B - UI   (http://localhost:5173)
npm run start:frontend
```
Open **http://localhost:5173**, create an account, and add tasks.

Run the API tests: `npm test` (6 tests: auth, validation, ownership, full CRUD).

## API
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | – | Create account, returns `{ token, user }` |
| POST | `/api/auth/login` | – | Log in, returns `{ token, user }` |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/tasks` | Bearer | List my tasks |
| POST | `/api/tasks` | Bearer | Create `{ title, description?, dueDate? }` |
| PUT / PATCH | `/api/tasks/:id` | Bearer | Update `title`, `description`, `dueDate`, `isCompleted` |
| DELETE | `/api/tasks/:id` | Bearer | Delete (204 on success) |

## How the requirements are met
- **JWT**: signed server-side (`jsonwebtoken`); the client keeps it **in memory only** (`frontend/src/api.js`) and sends `Authorization: Bearer <token>` on every request. A page refresh therefore logs the user out - a deliberate trade-off that avoids storing tokens in `localStorage`.
- **Route protection**: `Protected` / `GuestOnly` guards in `frontend/src/App.jsx`; any 401 clears the session and redirects to `/login`.
- **CRUD**: add form, inline edit, completion checkbox, delete. The UI state changes **only after the server confirms** (e.g. a task disappears only after the `204`).
- **Validation**: zod schemas on the server (400 + message), mirrored client-side for instant feedback; passwords hashed with bcrypt.
- **Loading/errors**: skeleton cards while loading, toast notification bars and a retry banner for failures.

## Production build
`npm run build` outputs the static frontend to `frontend/dist`. Set `VITE_API_URL` at build time if the API is hosted on another origin, and set `CLIENT_ORIGIN` on the API accordingly.
