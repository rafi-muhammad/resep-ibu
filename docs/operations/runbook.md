# Runbook

Panduan menjalankan, menguji, dan men-deploy Resep Ibu. Perintah ditulis untuk PowerShell di Windows; padanan bash disertakan bila berbeda.

Terakhir diverifikasi: 6 Desember 2026.

## 1. Prasyarat

| Kebutuhan | Versi |
| --- | --- |
| Node.js | 22 atau lebih baru |
| npm | 10 atau lebih baru |
| PHP | 8.4 atau lebih baru |
| Composer | 2.x |
| MySQL | 8.0 (CI memakai 8.0; pengembangan lokal boleh MariaDB 10.11) |
| Ekstensi PHP | `pdo_mysql`, `mbstring`, `fileinfo` |

## 2. Setup pertama

### 2.1 Backend

```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Buat database:

```sql
CREATE DATABASE resep_ibu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Sesuaikan `.env`:

```dotenv
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=resep_ibu
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173,localhost:4173,127.0.0.1:4173,localhost:8000,127.0.0.1:8000
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
SESSION_DOMAIN=null
```

Jangan commit `.env` atau kredensial nyata.

Jalankan migrasi, seeder, dan storage link:

```powershell
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve --host 127.0.0.1 --port 8000
```

`migrate:fresh` menghapus seluruh tabel. Gunakan hanya pada database lokal atau database demo yang boleh dibangun ulang.

### 2.2 Frontend

```powershell
cd frontend
npm install
npm run dev
```

Vite berjalan di `http://localhost:5173` dan mem-proxy `/api` serta `/sanctum` ke `http://127.0.0.1:8000`. Tidak perlu `.env.local` bila backend berada di port default.

Bila backend berada di host lain, buat `frontend/.env.local`:

```dotenv
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_CSRF_URL=http://localhost:8000/sanctum/csrf-cookie
```

### 2.3 Akun demo

Password semua akun: `resepibu123`.

| Peran | Email |
| --- | --- |
| Admin | `admin@resepibu.id` |
| Pembaca aktif | `pembaca1@resepibu.id` |
| Pembaca nonaktif | `pembaca2@resepibu.id` |
| Penulis | `dapur@resepibu.id` |

Akun dan data ini hanya untuk demo.

## 3. Menjalankan test

### 3.1 Backend

Buat database test terpisah:

```sql
CREATE DATABASE resep_ibu_backend_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Jalankan dengan environment test:

```powershell
cd backend
$env:DB_CONNECTION = 'mysql'
$env:DB_HOST = '127.0.0.1'
$env:DB_PORT = '3306'
$env:DB_DATABASE = 'resep_ibu_backend_test'
$env:DB_USERNAME = 'root'
$env:DB_PASSWORD = '<password-lokal>'
php artisan test
vendor\bin\pint --test
```

`RefreshDatabase` menghapus isi database test. Jangan arahkan ke database pengembangan atau produksi.

### 3.2 Frontend

```powershell
cd frontend
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```

Unit test memaksa `VITE_USE_MOCK=true` lewat konfigurasi Vitest. E2E default juga memakai mock:

```powershell
npm run test:e2e
```

E2E integrasi nyata memerlukan backend aktif dan database demo ter-seed:

```powershell
$env:VITE_USE_MOCK = 'false'
$env:CI = '1'
npx playwright test e2e/backend-integration.spec.ts
```

Tanpa `VITE_USE_MOCK=false`, suite integrasi di-skip otomatis.

## 4. CI

| Workflow | Pemicu | Isi |
| --- | --- | --- |
| `.github/workflows/frontend-ci.yml` | Push/PR yang menyentuh `frontend/**` | Typecheck, lint, format, unit test, build, E2E Chromium mode mock |
| `.github/workflows/backend.yml` | Push/PR yang menyentuh `backend/**` | PHPUnit terhadap MySQL 8.0, lalu Pint |

Backend CI memakai PHP 8.5, sedangkan `composer.json` mensyaratkan `^8.4.1`. Keduanya kompatibel, tetapi perbedaan versi perlu diingat saat menambah dependency.

Tidak ada job CI yang menjalankan frontend dan backend secara bersamaan. Regresi kontrak lintas stack baru terdeteksi lewat E2E integrasi manual atau lokal.

## 5. Deploy

### 5.1 Backend

1. Set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_URL` ke URL publik.
2. Set kredensial database produksi dan `SANCTUM_STATEFUL_DOMAINS`/`CORS_ALLOWED_ORIGINS` ke domain frontend.
3. Jalankan:

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

4. Arahkan document root web server ke `backend/public`.
5. Pastikan `backend/storage` dan `backend/bootstrap/cache` dapat ditulis proses web.
6. Jangan menjalankan `migrate:fresh` atau `db:seed` di produksi.

Catatan:

- Disk `public` berada di `storage/app/public`. Untuk multi-instance, gunakan volume bersama atau object storage.
- Session, cache, dan queue memakai database sesuai `.env.example`. Siapkan worker queue bila fitur antrean ditambahkan.
- HTTPS diperlukan agar cookie sesi dapat memakai atribut `Secure` di produksi.

### 5.2 Frontend

```bash
cd frontend
npm ci
npm run build
```

Hasil build ada di `frontend/dist`. Sajikan sebagai SPA dengan fallback semua route ke `index.html`.

Jika frontend dan backend berada di domain berbeda, set `VITE_API_BASE_URL` dan `VITE_CSRF_URL` saat build, lalu pastikan domain tersebut ada di konfigurasi Sanctum dan CORS backend.

## 6. Operasi rutin

| Tugas | Perintah |
| --- | --- |
| Melihat status migrasi | `php artisan migrate:status` |
| Menjalankan migrasi baru | `php artisan migrate` |
| Membangun ulang data demo | `php artisan migrate:fresh --seed` |
| Membersihkan cache konfigurasi | `php artisan optimize:clear` |
| Memeriksa route | `php artisan route:list` |
| Memeriksa log | `backend/storage/logs/laravel.log` |
| Cek kesehatan API | `GET /up` |

## 7. Troubleshooting

| Gejala | Penyebab umum | Tindakan |
| --- | --- | --- |
| `419` saat login atau menyimpan | Cookie CSRF belum diambil atau domain cookie tidak cocok | Pastikan `/sanctum/csrf-cookie` dipanggil, `credentials: 'include'`, dan `SESSION_DOMAIN` benar |
| `401` padahal sudah login | Host frontend tidak ada di `SANCTUM_STATEFUL_DOMAINS`, atau akun nonaktif | Periksa daftar host dan status akun |
| CORS error | Origin tidak ada di `CORS_ALLOWED_ORIGINS` | Tambahkan origin lengkap dengan skema dan port |
| Gambar upload `404` | `storage:link` belum dijalankan | Jalankan `php artisan storage:link` |
| `500` setelah deploy | `APP_KEY` kosong atau cache konfigurasi basi | `php artisan key:generate` lalu `php artisan optimize:clear` |
| Test backend menghapus data pengembangan | `DB_DATABASE` test salah | Arahkan ke `resep_ibu_backend_test` |
| E2E integrasi di-skip | `VITE_USE_MOCK` tidak bernilai `false` | Set environment sebelum menjalankan Playwright |
| Frontend memakai data mock | `VITE_USE_MOCK=true` masih aktif | Hapus variabel atau set `false`, lalu restart Vite |
| Login selalu gagal di lokal | Seeder belum dijalankan | `php artisan migrate:fresh --seed` |

## 8. Checklist sebelum rilis

- [ ] `php artisan test` dan Pint lulus.
- [ ] `npm run typecheck`, `lint`, `format:check`, `test`, `build` lulus.
- [ ] E2E alur kritis lulus.
- [ ] E2E integrasi nyata dijalankan minimal sekali terhadap database ter-seed.
- [ ] `APP_DEBUG=false` dan `APP_ENV=production`.
- [ ] Kredensial dan `.env` tidak masuk repositori.
- [ ] `SANCTUM_STATEFUL_DOMAINS` dan `CORS_ALLOWED_ORIGINS` hanya memuat domain yang dipakai.
- [ ] `storage:link` aktif dan file upload dapat diakses.
- [ ] Backup database tersedia sebelum migrasi produksi.
