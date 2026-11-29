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

The backend is not yet connected to the frontend. API authentication, domain endpoints, and integration examples are tracked by the backend issues.
