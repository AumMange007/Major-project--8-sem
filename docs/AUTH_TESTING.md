# Authentication testing

Two ways to verify auth: **automated tests** (fast, repeatable) and a **manual browser checklist** (confirms the real cookie flow).

## 1. Automated tests

```bash
cd backend
npm test
```

- Needs `MONGODB_URI` in `backend/.env`.
- Tests run in a **separate database, `serveease_test`**, and refuse to run on any database whose name does not end in `_test`. Your real `serveease` data is never touched.
- Expected result: `# pass 22`, `# fail 0`.

| Required scenario | Test |
|---|---|
| Successful registration | `registers a new user, starts a session and never leaks the password` |
| Password stored hashed | `stores a bcrypt hash, not the plain password` |
| Duplicate email | `rejects a duplicate email (case-insensitive) with 409` |
| Successful login | `logs in with correct credentials` |
| Incorrect password | `rejects a wrong password with a generic 401` |
| Protected endpoint, no auth | `401 without a cookie`, `401 with a tampered cookie` |
| Protected endpoint, with auth | `200 with a valid session...` |
| Logout | `clears the cookie and ends the session` |
| Persistent login after refresh | `survives repeated requests` and `a cookie saved from login still works from a brand-new client` |
| Role escalation blocked | `ignores role / privilege fields sent by the client` |
| Admin separation | three tests under `admin area` |
| Upload safety | photo accepted and served; fake image rejected and not left on disk |

## 2. Manual API test with curl

Use Git Bash, macOS or Linux. On **Windows PowerShell** use `curl.exe` (not `curl`) and put the JSON in a file: `-d "@body.json"`. Or use Postman / Thunder Client with cookies enabled.

```bash
API=http://localhost:5000/api/v1

# 1. Register  -> 201, Set-Cookie ... HttpOnly
curl -i -c jar.txt -X POST $API/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Demo User","email":"demo@example.com","phone":"9876543210","password":"Passw0rd123"}'

# 2. Same email again -> 409
curl -i -X POST $API/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Demo User","email":"demo@example.com","phone":"9876543210","password":"Passw0rd123"}'

# 3. Protected route without a cookie -> 401
curl -i $API/auth/me

# 4. Protected route with the cookie -> 200 (no password field in the body)
curl -i -b jar.txt $API/auth/me

# 5. Wrong password -> 401 "Invalid email or password"
curl -i -X POST $API/auth/login -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"WrongPass1"}'

# 6. Correct login -> 200
curl -i -c jar.txt -X POST $API/auth/login -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Passw0rd123"}'

# 7. Logout, then /me again -> 200, then 401
curl -i -b jar.txt -c jar.txt -X POST $API/auth/logout
curl -i -b jar.txt $API/auth/me

# 8. Privilege escalation attempt -> account is still a normal user
curl -s -X POST $API/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Sneaky","email":"sneaky@example.com","phone":"9876543211","password":"Passw0rd123","role":"admin"}'
# look for  "role":"user"
```

## 3. Manual browser checklist

Start both servers (see README), open <http://localhost:5173>.

| # | Do this | Expect |
|---|---|---|
| 1 | Click **Create account**, leave fields empty, submit | Field errors appear, no request sent |
| 2 | Type mismatching passwords | "Passwords do not match" |
| 3 | Register with valid details (try with and without a photo) | Redirected to `/dashboard`, name (and photo) shown in the navbar |
| 4 | Open DevTools, **Application → Cookies → localhost** | `serveease_token` exists with **HttpOnly** ticked |
| 5 | DevTools **Application → Local Storage** | Nothing token-like is stored |
| 6 | **Press F5** on `/dashboard` | Brief "Checking your session", then you are still logged in (persistent login) |
| 7 | Close the tab, reopen <http://localhost:5173/dashboard> | Still logged in |
| 8 | Click **Log out** | Back to a logged-out navbar; cookie removed |
| 9 | Visit `/dashboard` while logged out | Redirected to `/login`; after login you return to `/dashboard` |
| 10 | While logged in, visit `/login` or `/register` | Redirected to `/dashboard` |
| 11 | Register again with the same email | "An account with this email already exists" under the email field |
| 12 | Log in with a wrong password | "Invalid email or password" alert |
| 13 | As a normal user, visit `/admin` | Redirected to `/dashboard` |
| 14 | Log in at `/admin/login` with a normal user | "Invalid email or password" |
| 15 | Create an admin with `npm run seed:admin`, log in at `/admin/login` | Admin panel with account counts |
| 16 | Stop the backend, press F5 | "We can't reach ServeEase right now" with **Try again** (you are not shown as logged out) |
| 17 | Fail login 11 times | "Too many attempts. Please wait a few minutes..." |

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Backend exits with "Invalid environment configuration" | Missing or short `MONGODB_URI` / `JWT_SECRET` in `backend/.env` |
| "Could not connect to MongoDB" | Wrong password, special characters not URL-encoded, or your IP is not on the Atlas Network Access list |
| Browser shows a CORS error | Frontend is not on `http://localhost:5173`, or `CLIENT_ORIGINS` does not match exactly (no trailing path) |
| Login works but `/auth/me` returns 401 after refresh | Cookies blocked, or the frontend and API are on different *sites* in production. See `COOKIE_SAME_SITE` in the README |
| Profile photo not showing | API not running, or `VITE_API_BASE_URL` points to a different host than the one serving `/uploads` |
| "Too many attempts" while testing | Wait for the window to pass, or raise `AUTH_RATE_LIMIT_MAX` locally |
