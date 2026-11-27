# ServeEase

A hyperlocal classifieds and services marketplace for **Rajkot, Gujarat**. This repository is the **starter foundation**: a complete, working authentication system plus a clean structure to build listings, search and the admin tools on top.

> Status: authentication, landing page, user dashboard placeholder and admin login are done. Listings, payments and full Gujarati translation are **not** included yet (by design).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, JavaScript, React Router, Tailwind CSS 4, Axios, Context API |
| Backend | Node.js 20+, Express 5, Mongoose 9, MongoDB Atlas |
| Auth | JWT in HTTP-only cookie, bcrypt, Zod validation, Helmet, CORS, express-rate-limit |
| Uploads | Multer (profile photo, local disk for now) |

## Project structure

```
ServeEase/
├─ backend/
│  ├─ src/
│  │  ├─ config/        env.js (validated env), db.js (Mongo connection)
│  │  ├─ controllers/   auth, admin, health  (thin: HTTP in, HTTP out)
│  │  ├─ middleware/    auth (protect/authorize), validate, rateLimiters,
│  │  │                 upload, verifyOrigin, errorHandler
│  │  ├─ models/        User.js
│  │  ├─ routes/        index, auth, admin
│  │  ├─ services/      auth.service.js (business logic)
│  │  ├─ utils/         AppError, apiResponse, token (JWT + cookie)
│  │  ├─ validators/    auth.validator.js (Zod schemas)
│  │  ├─ scripts/       createAdmin.js
│  │  ├─ app.js         Express app (no listen, so tests can import it)
│  │  └─ server.js      connects to MongoDB, then listens
│  ├─ tests/            auth.test.js (22 integration tests)
│  ├─ uploads/          profile photos (git-ignored)
│  └─ .env.example
├─ frontend/
│  ├─ src/
│  │  ├─ app/           App.jsx (all routes), categories.js
│  │  ├─ components/    Navbar, Footer, Logo, Avatar, ui/ (Button, FormField, Alert, Spinner)
│  │  ├─ context/       AuthContext.js (+ useAuth), AuthProvider.jsx
│  │  ├─ features/auth/ LoginForm, RegisterForm, ProtectedRoute, GuestRoute,
│  │  │                 authApi.js, validation.js
│  │  ├─ layouts/       MainLayout, AuthLayout
│  │  ├─ pages/         Landing, Login, Register, Dashboard, AdminLogin, AdminDashboard, NotFound
│  │  ├─ services/      api.js (Axios), adminService.js
│  │  └─ styles/        index.css (Tailwind + palette tokens)
│  └─ .env.example
├─ docs/
│  ├─ API.md            endpoints with request/response examples
│  └─ AUTH_TESTING.md   automated + manual test procedure
├─ .gitignore
└─ README.md
```

## Quick start

### 1. Prerequisites
- Node.js **20 or newer** (`node -v`)
- A free **MongoDB Atlas** cluster

### 2. MongoDB Atlas (one-time)
1. Create a cluster, then **Database Access → Add New Database User** (username + password).
2. **Network Access → Add IP Address** (your current IP, or `0.0.0.0/0` for development only).
3. **Connect → Drivers** and copy the `mongodb+srv://...` string.
4. Do **not** create the `serveease` database by hand. Mongoose creates it on first use, and the code always selects it by name, so other projects on the same cluster are untouched.
5. If your password has special characters (`@ : / ?`), URL-encode them.

### 3. Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Edit `backend/.env`:
- `MONGODB_URI` = your Atlas string (no database name in the path)
- `JWT_SECRET` = a random string of 32+ characters. Generate one:
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

```bash
npm run dev                 # API on http://localhost:5000/api/v1
```

You should see `MongoDB connected (database: serveease)`. Check <http://localhost:5000/api/v1/health>.

### 4. Frontend (second terminal)

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

No `.env` is needed unless the API is not on `http://localhost:5000/api/v1`.

### 5. Create the first administrator

Admins can never be created through the website. Provision one from the server:

1. Add to `backend/.env`: `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` (see `.env.example`).
2. `cd backend && npm run seed:admin`
3. **Delete the `ADMIN_*` lines from `.env`.**
4. Sign in at <http://localhost:5173/admin/login>.

To promote someone who already registered: `npm run seed:admin -- --promote`.

## URLs and ports

| What | URL |
|---|---|
| Frontend | http://localhost:5173 (fixed; Vite fails instead of picking another port, because CORS expects it) |
| API | http://localhost:5000/api/v1 |
| Health check | http://localhost:5000/api/v1/health |
| Uploaded photos | http://localhost:5000/uploads/profiles/&lt;file&gt; |

## How authentication works

```mermaid
sequenceDiagram
  participant B as Browser (React)
  participant A as Express API
  participant D as MongoDB (serveease)
  B->>A: POST /auth/login {email, password}
  A->>D: find user (+password hash)
  A->>A: bcrypt.compare, sign JWT (sub = user id)
  A-->>B: 200 + Set-Cookie serveease_token (HttpOnly)
  Note over B: JavaScript never sees the token
  B->>A: GET /auth/me (cookie sent automatically)
  A->>A: verify JWT
  A->>D: load user by id, role read fresh from DB
  A-->>B: 200 {user}
  Note over B: On page refresh, AuthProvider calls /auth/me again, so the user stays logged in
```

## Architecture decisions

| Decision | Reason |
|---|---|
| JWT in an **HTTP-only cookie**, never localStorage | XSS cannot steal the token. The browser attaches it automatically (`withCredentials`). |
| Token holds only the user id; **role is read from the DB on every request** | Role changes and deleted accounts take effect immediately. Nothing about privileges is trusted from the client. |
| Session restored by `GET /auth/me` on app start | Cookie is invisible to JS, so the server is the source of truth. Network failures show a retry screen instead of a fake "logged out" state. |
| `app.js` separate from `server.js` | Tests import the app without opening a port. |
| Controllers → services → models | Controllers stay thin. Business rules are reusable (the seed script uses the same Zod schema). |
| Zod validates **and strips unknown fields** | `role`, `isAdmin` etc. in a request are dropped. `z.string()` also blocks NoSQL operator injection like `{"$gt": ""}`. |
| Separate `POST /auth/admin/login` | Admin UI has its own door. A normal user gets the same generic `401` there. |
| Admin created only by `npm run seed:admin` | No public path can grant admin. |
| Same generic error for unknown email and wrong password, plus constant-time dummy hash | Prevents account enumeration through messages or timing. |
| Login limiter counts **failed** attempts only; register limiter counts all | Brute-force protection without locking out normal use. |
| `verifyOrigin` middleware on non-GET requests | Extra CSRF defence for cookie auth: browser requests from unlisted origins are rejected. |
| Magic-byte check on uploads | The declared MIME type can be faked; the file signature cannot. |
| One response envelope | `{success, message, data}` or `{success:false, message, code, errors?}` |
| Gujarati category names are static for now | Full i18n (e.g. `react-i18next`) is a later milestone; no extra package was added yet. |

## Requirement checklist

| Requirement | Where |
|---|---|
| bcrypt hashing, never return hash | `models/User.js` (pre-save hook, `select:false`, `toJSON` strips it) |
| HTTP-only cookie, correct local vs production flags | `utils/token.js` (`secure` only in production, `sameSite` from `COOKIE_SAME_SITE`) |
| No admin via public registration | `registerSchema` ignores `role`; service forces `role: 'user'` |
| Duplicate email handled | Pre-check (`409`) plus unique index and `11000` handler for races |
| CORS explicit origins + credentials | `app.js`, `CLIENT_ORIGINS` |
| Rate limiting | `middleware/rateLimiters.js` |
| Centralised errors, 404, health | `middleware/errorHandler.js`, `routes/index.js` |
| Separate `serveease` database | `MONGODB_DB_NAME` + `connectDB()` |
| Protected frontend routes, loading and error states | `features/auth/ProtectedRoute.jsx`, `GuestRoute.jsx`, `SessionError.jsx` |

## Scripts

| Where | Command | Purpose |
|---|---|---|
| backend | `npm run dev` | API with auto-restart |
| backend | `npm start` | API (production) |
| backend | `npm test` | 22 integration tests (separate `serveease_test` database) |
| backend | `npm run seed:admin` | Create or promote an administrator |
| frontend | `npm run dev` | Dev server |
| frontend | `npm run build` | Production build into `dist/` |

## What was verified before handoff

| Check | Result |
|---|---|
| Backend: 22 integration tests against a real MongoDB 8 | All pass |
| Admin seed script (create, repeat run) | Works |
| Live server: CORS preflight, cookie is HttpOnly, admin-only route, rate limit returns `429` on the 11th failed login | Works |
| Frontend: `vite build` and dev server | Builds and serves |
| **Not tested here** | Your Atlas cluster (no access from the sandbox) and clicking through the UI in a real browser. Follow `docs/AUTH_TESTING.md` once on your machine. |

## Manual configuration still needed

1. Atlas user, IP allow-list and connection string in `backend/.env`.
2. A real `JWT_SECRET`.
3. Create the admin with `npm run seed:admin`.
4. Gujarati category names should be reviewed by a native speaker.
5. Before deploying: set `NODE_ENV=production`, `CLIENT_ORIGINS` to the real site, `TRUST_PROXY=1` behind a proxy, and read the cookie notes below.

## Deployment notes

- **Frontend and API on the same site** (e.g. `app.example.com` and `api.example.com`): keep `COOKIE_SAME_SITE=lax`.
- **Different sites** (e.g. `*.vercel.app` and `*.onrender.com`): set `COOKIE_SAME_SITE=none`. This needs HTTPS and weakens built-in CSRF protection, so add a CSRF token before going live. Same-site hosting is simpler.
- **Photos** are saved on local disk, which many hosts erase on redeploy. Move to Cloudinary or S3 before production (only `middleware/upload.js` and the service change).

## Suggested next milestones for Antigravity

1. Listings module (model, CRUD, ownership checks using `req.user.id`, never a body field).
2. Category-specific fields and image gallery.
3. Search, filters and Rajkot area/locality data.
4. Contact-seller flow.
5. i18n (English/Gujarati) with a language switcher.
6. Email verification and password reset.
7. Admin moderation tools behind `authorize('admin')`.
