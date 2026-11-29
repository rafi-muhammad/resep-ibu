# Resep Ibu Backend

Laravel API backend using MySQL. This application runs independently; the React frontend still uses its mock repositories and is not integrated.

## Requirements

- PHP 8.3 or newer with `pdo_mysql`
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

## Tests

The PHPUnit configuration targets a separate MySQL database named `resep_ibu_backend_test`. Create that database before running tests:

```sql
CREATE DATABASE resep_ibu_backend_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Set `DB_HOST`, `DB_PORT`, `DB_USERNAME`, and `DB_PASSWORD` in the process environment for test runs. The test suite uses `RefreshDatabase`; never point it at a development or production database.

```powershell
php artisan test
php vendor\bin\pint --test
```

The backend is not yet connected to the frontend. Domain endpoints and browser integration remain tracked by the backend issues.
