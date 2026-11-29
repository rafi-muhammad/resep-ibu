# Resep Ibu Backend

Laravel API backend using MySQL. This application runs independently; the React frontend still uses its mock repositories and is not integrated.

## Requirements

- PHP 8.4.1 or newer with `pdo_mysql`
- Composer
- MySQL 8.0 or a compatible MySQL server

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

Run migrations and start Laravel:

```powershell
php artisan migrate
php artisan serve
```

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

Profile request properties follow the frontend contract: `name`, `email`, `bio`, and `avatar`; password changes use `currentPassword` and `newPassword`. The response maps database `avatar_path` to `avatar`, IDs to strings, and `created_at` to `joinedAt`. Only the four documented preset avatar paths are accepted. Validation errors use HTTP `422` with `message` and `errors`; invalid login returns a generic `401`. An unauthenticated `GET /api/v1/auth/me` returns `401`, which an eventual frontend adapter should map to `null`.

The frontend is intentionally not connected in this stage. The CSRF and browser settings prepare the backend for later integration; no frontend files or demo-auth behavior are changed.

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
| `GET` | `/api/v1/recipes` | Public; `q` searches titles, `category` accepts ID or slug, `sort=terbaru\|populer\|az`, `page`, `perPage` |
| `GET` | `/api/v1/recipes/{slug}` | Public recipe detail |
| `GET` | `/api/v1/categories` | Public active categories; `page`, `perPage` |
| `GET` | `/api/v1/categories/{slug}` | Public active category |
| `GET` | `/api/v1/authors/{id}` | Public author summary |
| `GET` | `/api/v1/content/about`, `/api/v1/content/team` | Public content; team list is paginated |
| `POST` | `/api/v1/contact` | Public contact submission; rate limited |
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

Start the backend after setting up the database:

```powershell
php artisan migrate --seed
php artisan serve --host 127.0.0.1 --port 8000
```

For a disposable local database only, `php artisan migrate:fresh --seed` rebuilds all tables and seeds the local test account. It drops existing tables; never run it against shared or production data.

The seeder creates a local test account using the factory's default password (`password`). This is for disposable local development only; never seed it into a shared or production database. To exercise admin routes locally, register a local account first, then promote only that local account with Tinker:

```powershell
php artisan tinker --execute="App\Models\User::where('email', 'local-admin@example.com')->firstOrFail()->forceFill(['role' => 'admin'])->save();"
```

Make a public API request and inspect the response envelope:

```powershell
$baseUrl = 'http://127.0.0.1:8000'
Invoke-RestMethod -Uri "$baseUrl/api/v1/recipes?sort=terbaru&page=1&perPage=10"
```

For cookie-session authentication, bootstrap CSRF outside the API prefix, retain the cookies, and send the decoded `XSRF-TOKEN` as `X-XSRF-TOKEN` on state-changing requests:

```powershell
$webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/sanctum/csrf-cookie" -WebSession $webSession | Out-Null
$xsrfCookie = $webSession.Cookies.GetCookies([Uri]$baseUrl) |
    Where-Object { $_.Name -eq 'XSRF-TOKEN' } |
    Select-Object -First 1
$headers = @{
    Accept = 'application/json'
    Origin = 'http://127.0.0.1:5173'
    'X-XSRF-TOKEN' = [Uri]::UnescapeDataString($xsrfCookie.Value)
}
$registerBody = @{
    name = 'Local API Test'
    email = 'local-admin@example.com'
    password = 'local-test-password-123'
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/register" -Method Post `
    -WebSession $webSession -Headers $headers -ContentType 'application/json' -Body $registerBody
Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/me" -WebSession $webSession `
    -Headers @{ Accept = 'application/json' }
```

The frontend remains on mock repositories and is not connected to these endpoints. Do not change frontend adapters, authentication, environment, or proxy settings as part of this backend runbook.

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

`RefreshDatabase` modifies the configured test database. Never point it at a development or production database. CI runs the same suite against an ephemeral MySQL 8.0 service; MariaDB may be useful for local development but does not replace the MySQL CI run.
