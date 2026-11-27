# ServeEase API

Base URL (local): `http://localhost:5000/api/v1`

## Conventions

- Authentication is an **HTTP-only cookie** named `serveease_token`, set by register and login. Clients must send cookies (`withCredentials: true` in Axios, `credentials: 'include'` in fetch, `-b cookies.txt` in curl).
- Success: `{ "success": true, "message": "...", "data": { ... } }`
- Error: `{ "success": false, "message": "...", "code": "...", "errors": [{ "field", "message" }] }` (`errors` only for validation).
- The user object never contains `password`:

```json
{
  "id": "6af9917009e8ace6716616da",
  "name": "Test User",
  "email": "test.user@example.com",
  "phone": "+919876543210",
  "profileImage": null,
  "role": "user",
  "createdAt": "2026-11-15T11:03:12.884Z",
  "updatedAt": "2026-11-15T11:03:12.884Z"
}
```

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | none | Liveness + database state |
| POST | `/auth/register` | none | Create a normal user and sign in |
| POST | `/auth/login` | none | Sign in |
| POST | `/auth/admin/login` | none | Sign in, admins only |
| POST | `/auth/logout` | none | Clear the session cookie |
| GET | `/auth/me` | cookie | Current user |
| GET | `/admin/overview` | cookie + admin | Admin-only placeholder |

---

### GET /health

```json
200
{ "success": true, "message": "ServeEase API is running",
  "data": { "uptimeSeconds": 42, "database": "connected", "timestamp": "2026-11-15T11:00:00.000Z" } }
```

### POST /auth/register

Content type: `multipart/form-data` (needed for the optional photo). `application/json` also works when there is no photo.

| Field | Required | Rules |
|---|---|---|
| `name` | yes | 2 to 80 characters |
| `email` | yes | valid, unique, stored lower-case |
| `phone` | yes | Indian mobile, e.g. `9876543210`, `+91 98765 43210`. Stored as `+919876543210` |
| `password` | yes | 8 to 64 characters, at least one letter and one number |
| `profileImage` | no | file, JPEG, PNG or WebP, up to 2 MB |

Any other field (such as `role`) is ignored. `confirmPassword` is checked in the frontend only.

```bash
curl -i -c cookies.txt -X POST http://localhost:5000/api/v1/auth/register \
  -F "name=Test User" -F "email=test.user@example.com" \
  -F "phone=9876543210" -F "password=Passw0rd123" \
  -F "profileImage=@./me.png"
```

```json
201  + Set-Cookie: serveease_token=...; Path=/; HttpOnly; SameSite=Lax
{ "success": true, "message": "Account created successfully",
  "data": { "user": { "id": "...", "name": "Test User", "email": "test.user@example.com",
                       "phone": "+919876543210", "profileImage": "/uploads/profiles/<uuid>.png",
                       "role": "user", "createdAt": "...", "updatedAt": "..." } } }
```

Errors:

```json
409 { "success": false, "message": "An account with this email already exists", "code": "DUPLICATE" }

422 { "success": false, "message": "Please correct the highlighted fields", "code": "VALIDATION_ERROR",
      "errors": [ { "field": "email", "message": "Enter a valid email address" },
                  { "field": "password", "message": "Password must be at least 8 characters" } ] }

400 { "success": false, "message": "The uploaded file is not a valid image", "code": "INVALID_FILE_TYPE" }
```

### POST /auth/login

```bash
curl -i -c cookies.txt -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test.user@example.com","password":"Passw0rd123"}'
```

```json
200 + Set-Cookie: serveease_token=...; HttpOnly
{ "success": true, "message": "Logged in successfully", "data": { "user": { "...": "..." } } }

401 { "success": false, "message": "Invalid email or password", "code": "INVALID_CREDENTIALS" }
```

The `401` is identical for an unknown email and a wrong password.

### POST /auth/admin/login

Same body as login. Succeeds only when the account has `role: "admin"`. A normal user receives the same `401 INVALID_CREDENTIALS`.

### POST /auth/logout

```bash
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:5000/api/v1/auth/logout
```

```json
200 + Set-Cookie: serveease_token=; Expires=Thu, 01 Jan 1970 ...
{ "success": true, "message": "Logged out successfully", "data": {} }
```

Always succeeds, even without a session.

### GET /auth/me

```bash
curl -b cookies.txt http://localhost:5000/api/v1/auth/me
```

```json
200 { "success": true, "message": "OK", "data": { "user": { "...": "..." } } }

401 { "success": false, "message": "Authentication required", "code": "UNAUTHENTICATED" }
401 { "success": false, "message": "Your session is invalid or has expired. Please log in again.", "code": "UNAUTHENTICATED" }
```

### GET /admin/overview

```json
200 { "success": true, "message": "OK", "data": { "totalUsers": 12, "admins": 1 } }
401 not signed in      (code UNAUTHENTICATED)
403 not an admin       { "message": "You do not have permission to do this", "code": "FORBIDDEN" }
```

## Error codes

| HTTP | `code` | Meaning |
|---|---|---|
| 400 | `MALFORMED_JSON`, `INVALID_FILE_TYPE`, `UPLOAD_ERROR` | Bad request body or file |
| 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` | No or bad session, wrong login |
| 403 | `FORBIDDEN`, `ORIGIN_NOT_ALLOWED` | Not allowed (role or browser origin) |
| 404 | `NOT_FOUND` | Unknown route |
| 409 | `DUPLICATE` | Email already registered |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 10 KB (JSON) |
| 422 | `VALIDATION_ERROR` | Field errors in `errors` |
| 429 | `RATE_LIMITED` | Too many attempts. Wait and retry |
| 500 | `INTERNAL_ERROR` | Unexpected server error (details only in server logs) |
