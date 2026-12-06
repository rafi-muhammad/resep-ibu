# Resep Ibu Backend

Laravel API backend using MySQL. The React frontend uses this API by default through the HTTP adapter in `frontend/src/lib/api/http/`. Mock repositories are opt-in for unit tests and mock-mode E2E (`VITE_USE_MOCK=true`).

Dokumentasi terkait: [referensi API](../docs/architecture/api-reference.md), [model data](../docs/architecture/data-model.md), [gambaran sistem](../docs/architecture/system-overview.md), dan [runbook](../docs/operations/runbook.md).

## Requirements

- PHP 8.4 or newer with `pdo_mysql`
- Composer
- MySQL 8.0 or a compatible server (local verification uses MariaDB 10.11)

## Local setup

From this directory:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Create a MySQL database and user, then set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` in `.env`. Do not commit `.env` or real credentials.

```sql
CREATE DATABASE resep_ibu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Run migrations and seed the demo data, then start Laravel:

```powershell
php artisan migrate:fresh --seed
php artisan serve --host localhost --port 8000
```

`DemoSeeder` mirrors the frontend fixtures: 4 users, 7 categories, 24 recipes, 48 ratings, 8 comments (one hidden for moderation), 6 contact messages, 3 team members, and About content. It is idempotent, so running it again does not duplicate rows. Demo accounts use password `resepibu123`:

| Role | Email |
| --- | --- |
| Admin | `admin@resepibu.id` |
| Reader (active) | `pembaca1@resepibu.id` |
| Reader (inactive) | `pembaca2@resepibu.id` |

These accounts and all seeded data are demo-only. Never run `migrate:fresh` against shared or production data.

Laravel's health endpoint is `GET /up`. Versioned API routes use `/api/v1`; API resources use `data` and `meta`, and validation errors use `message` and `errors`.

## Authentication API

The backend uses Sanctum's first-party cookie session; it does not issue personal access tokens. Configure the allowed frontend origins and stateful hosts in `.env` (`SANCTUM_STATEFUL_DOMAINS` and `CORS_ALLOWED_ORIGINS`) before using a browser client. For local Vite, the example values allow `localhost:5173` and `127.0.0.1:5173`.

The CSRF bootstrap route is `GET /sanctum/csrf-cookie`, outside the `/api/v1` prefix. A browser client must include credentials, call this endpoint before its first state-changing request, and send the decoded `XSRF-TOKEN` cookie as `X-XSRF-TOKEN`. Laravel returns `419` when CSRF validation fails.

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public; new accounts are always active users |
| `POST` | `/api/v1/auth/login` | Public; limited to five attempts per minute per email/IP |
| `GET` | `/api/v1/auth/me` | Authenticated active user |
| `POST` | `/api/v1/auth/logout` | Authenticated active user |
| `PATCH` | `/api/v1/profile` | Authenticated user's own profile |
| `PATCH` | `/api/v1/profile/password` | Authenticated user; requires current password |

Profile request properties follow the frontend contract: `name`, `email`, `bio`, and `avatar`; password changes use `currentPassword` and `newPassword`. The response maps database `avatar_path` to `avatar`, IDs to strings, and `created_at` to `joinedAt`. `avatar` accepts one of the documented presets or a multipart JPG/JPEG/PNG/WEBP file up to 2,048 KB; uploaded files are stored server-side and returned as public URLs. Validation errors use HTTP `422` with `message` and `errors`; invalid login returns a generic `401`. An unauthenticated `GET /api/v1/auth/me` returns `401`, which the frontend adapter maps to `null`.

The frontend defaults to this adapter. Set `VITE_USE_MOCK=true` only when running unit tests or mock-mode E2E, which keeps those suites deterministic.

## API contract and endpoint map

Successful responses use an envelope. Non-paginated operations return an empty `meta` object:

```json
{
  "data": {},
  "meta": {}
}
```

Paginated list responses put the items in `data` and pagination details in `meta`:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "perPage": 25,
    "total": 0,
    "totalPages": 1
  }
}
```

Validation errors return HTTP `422` with `message` and a field-keyed `errors` object. Other common statuses are `401` (not authenticated), `403` (not an admin), `404` (not found), `409` (conflict), `419` (invalid or expired CSRF token), and `429` (rate limited). IDs are serialized as strings. Repository adapters will need to map `data` and `meta` into the frontend's `Paginated<T>` shape; adapters are not part of this backend work.

| Method | Endpoint | Access and notes |
| --- | --- | --- |
| `GET` | `/api/v1/recipes` | Public; `q` searches title, excerpt, story, ingredient group titles, and ingredient items; `category` accepts ID or slug, `sort=terbaru\|populer\|az`, `page`, `perPage` |
| `GET` | `/api/v1/recipes/{slug}` | Public recipe detail with `rating` and `ratingCount` |
| `POST` | `/api/v1/recipes/{slug}/ratings` | Authenticated active user; `{score: 1..5}`; upserts one rating per user, author cannot rate own recipe |
| `DELETE` | `/api/v1/recipes/{slug}/ratings` | Authenticated active user; removes own rating |
| `GET` | `/api/v1/recipes/{slug}/comments` | Public; visible comments newest first, 5 per page by default (max 50) |
| `POST` | `/api/v1/recipes/{slug}/comments` | Authenticated active user; `{body: 3..1000}`; one user may post many comments |
| `PATCH` | `/api/v1/comments/{id}` | Author only; updates own comment |
| `DELETE` | `/api/v1/comments/{id}` | Author or admin |
| `GET` | `/api/v1/admin/comments` | Admin; filters `q`, `status=all\|visible\|hidden`, paginated |
| `PATCH` | `/api/v1/admin/comments/{id}` | Admin; `{status: visible\|hidden}` |
| `DELETE` | `/api/v1/admin/comments/{id}` | Admin; permanent delete |
| `GET` | `/api/v1/categories` | Public active categories; `page`, `perPage` |
| `GET` | `/api/v1/categories/{slug}` | Public active category |
| `GET` | `/api/v1/authors/{id}` | Public author summary |
| `GET` | `/api/v1/content/about`, `/api/v1/content/team` | Public content; team list is paginated |
| `POST` | `/api/v1/contact` | Public contact submission; requires `topic` (`pertanyaan-resep`, `saran-fitur`, `laporan-kesalahan`, `kerja-sama`, `lainnya`); rate limited |
| `POST` | `/api/v1/recipes` | Authenticated; multipart recipe contribution and image upload (JPG/JPEG/PNG, max 5 MB) |
| `GET/DELETE` | `/api/v1/me/recipes`, `/api/v1/me/recipes/{id}` | Authenticated user's own recipes |
| `GET` | `/api/v1/me/saved` | Authenticated user's saved recipes |
| `POST/DELETE` | `/api/v1/me/saved/{recipe}` | Save or unsave a recipe |
| `PATCH` | `/api/v1/profile` | Authenticated user's own profile |
| `PATCH` | `/api/v1/profile/password` | Authenticated user's own password |
| `GET` | `/api/v1/admin/dashboard`, `/api/v1/admin/recipes`, `/api/v1/admin/categories`, `/api/v1/admin/users`, `/api/v1/admin/messages`, `/api/v1/admin/team` | Admin only; list endpoints support pagination and documented filters |
| `GET` | `/api/v1/admin/categories/{id}`, `/api/v1/admin/messages/{id}` | Admin only; resource details |
| `POST` | `/api/v1/admin/categories`, `/api/v1/admin/team` | Admin only; create resource |
| `PATCH` | `/api/v1/admin/recipes/{id}/status`, `/api/v1/admin/categories/{id}`, `/api/v1/admin/users/{id}/status`, `/api/v1/admin/messages/{id}`, `/api/v1/admin/team/{id}` | Admin only; update documented status/content fields |
| `DELETE` | `/api/v1/admin/recipes/{id}`, `/api/v1/admin/categories/{id}`, `/api/v1/admin/messages/{id}`, `/api/v1/admin/team/{id}` | Admin only |
| `GET/PUT` | `/api/v1/admin/content/about` | Admin only; read or replace About content |

Admin list filters: recipes accept `q`, `status`, and `category`; categories, users, and team accept `q` and `status`; messages accept `read=all|read|unread`. All paginated endpoints accept `page` and `perPage` (maximum 200).

## Run and smoke-test without the frontend

Start the backend after setting up the database. Use `migrate:fresh --seed` only for a disposable local database; it rebuilds and seeds the demo data.

```powershell
php artisan migrate:fresh --seed
php artisan serve --host 127.0.0.1 --port 8000
```

Sign in with a demo account instead of creating one by hand. The active reader can use every non-admin flow; the admin can use `/api/v1/admin/*`:

```powershell
$baseUrl = 'http://127.0.0.1:8000'
$webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/sanctum/csrf-cookie" -WebSession $webSession | Out-Null
$xsrfCookie = $webSession.Cookies.GetCookies([Uri]$baseUrl) |
    Where-Object { $_.Name -eq 'XSRF-TOKEN' } |
    Select-Object -First 1
$headers = @{
    Accept = 'application/json'
    'X-XSRF-TOKEN' = [Uri]::UnescapeDataString($xsrfCookie.Value)
}
$loginBody = @{
    email = 'admin@resepibu.id'
    password = 'resepibu123'
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/login" -Method Post `
    -WebSession $webSession -Headers $headers -ContentType 'application/json' -Body $loginBody
```

Make a public API request and inspect the response envelope:

```powershell
$baseUrl = 'http://127.0.0.1:8000'
Invoke-RestMethod -Uri "$baseUrl/api/v1/recipes?sort=terbaru&page=1&perPage=10"
```

## Frontend integration

The frontend uses the HTTP adapter by default. Create `frontend/.env.local` (or set the variables in the shell) only when the backend is not reachable through the Vite proxy:

```powershell
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_CSRF_URL=http://localhost:8000/sanctum/csrf-cookie
```

The backend must allow the frontend origin in `SANCTUM_STATEFUL_DOMAINS` and `CORS_ALLOWED_ORIGINS`. The example `.env` allows `localhost:5173` and `localhost:4173` (Vite dev and Playwright preview). The adapter sends credentials, bootstraps CSRF before state-changing requests, aggregates every paginated page where the repository returns an array, and maps HTTP errors to `ApiError`:

| Status | `ApiError.code` |
| --- | --- |
| 400/422 | `VALIDATION` (with `fields`) |
| 401 | `UNAUTHORIZED` |
| 403 | `FORBIDDEN` |
| 404 | `NOT_FOUND` |
| 405 | `NOT_AVAILABLE` |
| 409 | `CONFLICT` |
| 419 | `CSRF` (refresh cookie once, then retry) |
| 429 | `RATE_LIMIT` (with `retryAfter`) |
| 500/502 | `SERVER` |
| 503/504 | `UNAVAILABLE` |
| network/timeout | `NETWORK`/`TIMEOUT` |

`getSession` maps only `401` to `null`; other errors propagate. Recipe detail and author lookups map `404` to `null`. With `VITE_USE_MOCK` unset, the UI uses these HTTP repositories.

## Tests

The PHPUnit configuration targets MySQL and a dedicated database named `resep_ibu_backend_test`. Create the database before running tests:

```sql
CREATE DATABASE resep_ibu_backend_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Set the connection values in the process environment for test runs. In PowerShell:

```powershell
$env:DB_CONNECTION = 'mysql'
$env:DB_HOST = '127.0.0.1'
$env:DB_PORT = '3306'
$env:DB_DATABASE = 'resep_ibu_backend_test'
$env:DB_USERNAME = 'root'
$env:DB_PASSWORD = '<local-test-password>'
php artisan test
vendor\bin\pint --test
```

Current backend suite: 69 tests, 553 assertions (rating, comments and moderation, avatar upload, demo seeder, error handling, public/owned/admin APIs).

Frontend unit and integration checks (run from `frontend/`):

```powershell
npm run typecheck
npm run lint
npm run test
VITE_USE_MOCK=false VITE_API_BASE_URL=http://localhost:8000/api/v1 `
  VITE_CSRF_URL=http://localhost:8000/sanctum/csrf-cookie CI=1 `
  npx playwright test e2e/backend-integration.spec.ts
```

The Playwright integration suite expects the backend on `:8000` with a seeded database; it runs 11 flows (including rating input and comment moderation) and uses its own Vite server on `:4173`. Run it with `VITE_USE_MOCK=false`; otherwise it is skipped automatically so the mock-mode CI job stays green.

`RefreshDatabase` modifies the configured test database. Never point it at a development or production database. CI runs the same suite against an ephemeral MySQL 8.0 service; MariaDB may be useful for local development but does not replace the MySQL CI run.
