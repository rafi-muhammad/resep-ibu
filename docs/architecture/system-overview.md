# Gambaran Sistem Resep Ibu

Dokumen ini menjelaskan bagaimana aplikasi disusun, bagaimana satu permintaan mengalir dari browser ke database, dan batas sistem yang perlu diketahui sebelum mengubah kode. Rincian endpoint ada di [referensi API](api-reference.md); rincian tabel ada di [model data](data-model.md).

Terakhir diverifikasi: 6 Desember 2026.

## 1. Ringkasan

Resep Ibu adalah aplikasi web dua bagian:

- **Frontend** — React 19, TypeScript strict, Vite, Tailwind CSS v4, React Router. Semua halaman berbahasa Indonesia.
- **Backend** — Laravel 13, PHP 8.4+, MySQL 8.0. API berversi di `/api/v1`.

Keduanya berjalan di origin berbeda saat pengembangan. Vite mem-proxy `/api` dan `/sanctum` ke `http://127.0.0.1:8000`, sehingga frontend dapat memakai path relatif tanpa konfigurasi tambahan.

```mermaid
flowchart LR
    Browser[Browser<br/>React SPA] -->|HTTP + cookie sesi| Web[Laravel]
    Web -->|Eloquent| DB[(MySQL)]
    Web -->|disk public| Storage[(storage/app/public)]
    Browser -->|gambar| Storage
```

## 2. Tanggung jawab tiap bagian

| Bagian | Lokasi | Tanggung jawab |
| --- | --- | --- |
| Halaman dan fitur | `frontend/src/features` | Merender UI, mengelola state halaman, memanggil repository |
| Komponen bersama | `frontend/src/components` | Primitif UI, layout, kartu dan kontrol resep |
| Kontrak data | `frontend/src/lib/api` | Tipe domain, antarmuka repository, adapter mock dan HTTP |
| Routing | `frontend/src/app` | Peta route, guard login/admin, lazy loading, error boundary |
| API | `backend/routes/api.php` | Satu-satunya daftar endpoint yang tersedia |
| Validasi request | `backend/app/Http/Requests` | Aturan input per endpoint |
| Logika tulis | `backend/app/Actions` | Operasi multi-tabel dan pengelolaan file |
| Bentuk response | `backend/app/Http/Resources` | Pemetaan model ke DTO frontend |
| Otorisasi | `backend/app/Http/Middleware` | Akun aktif dan peran admin |
| Skema | `backend/database/migrations` | Tabel, foreign key, dan indeks |
| Data demo | `backend/database/seeders` | Data awal yang idempoten |

## 3. Alur satu permintaan

Contoh: pengguna membuka detail resep.

1. React Router memuat `RecipeDetailPage` untuk `/resep/:slug`.
2. Hook `useRecipeDetail` memanggil `repositories.recipes.getBySlug(slug)`.
3. Karena `VITE_USE_MOCK` tidak diset, instance repository adalah adapter HTTP.
4. `client.ts` mengirim `GET /api/v1/recipes/{slug}` dengan `credentials: 'include'`.
5. Laravel mencocokkan route, menjalankan middleware, lalu `RecipeController::show`.
6. Query memuat agregat rating dan relasi bahan/langkah; `RecipeResource` membentuk JSON.
7. Response memakai envelope `{ data, meta }`. Adapter memetakan `data` ke tipe `Recipe`.
8. Halaman merender bahan, langkah, rating, input rating, dan komentar.

Untuk permintaan yang mengubah data, alurnya sama dengan dua tambahan:

- Sebelum request pertama, adapter memanggil `GET /sanctum/csrf-cookie`.
- Cookie `XSRF-TOKEN` dikirim kembali sebagai header `X-XSRF-TOKEN`.
- Jika server membalas `419`, adapter menyegarkan cookie sekali lalu mengulang request.

## 4. Autentikasi dan otorisasi

Backend memakai session cookie Sanctum untuk SPA, bukan personal access token.

| Lapisan | Mekanisme |
| --- | --- |
| Login | `POST /api/v1/auth/login`, session diregenerasi setelah berhasil |
| Sesi browser | Cookie sesi Laravel, `credentials: 'include'` di frontend |
| CSRF | Cookie `XSRF-TOKEN` + header `X-XSRF-TOKEN` |
| Akun nonaktif | `EnsureActiveAccount` memutus sesi dan membalas `401` |
| Admin | `EnsureAdmin` membalas `403` bila peran bukan `admin` |
| Frontend | `AuthProvider` menyimpan pengguna aktif; `ProtectedRoute` dan `AdminRoute` menjaga halaman |

Konsekuensi yang perlu diingat:

- Frontend dan backend harus berbagi domain induk atau terdaftar di `SANCTUM_STATEFUL_DOMAINS`.
- Origin frontend harus ada di `CORS_ALLOWED_ORIGINS`.
- Login dibatasi lima percobaan per menit per kombinasi email dan IP. Endpoint tulis lain belum memiliki rate limit (lihat bagian 8).

## 5. Kontrak response dan error

Response sukses selalu memakai envelope:

```json
{ "data": {}, "meta": {} }
```

Daftar berpaginasi menaruh item di `data` dan metadata di `meta`:

```json
{
  "data": [],
  "meta": { "page": 1, "perPage": 12, "total": 24, "totalPages": 2 }
}
```

Error memakai `message` dan `errors`:

```json
{
  "message": "Data yang dikirim tidak valid.",
  "errors": { "email": ["Email sudah dipakai."] }
}
```

Pemetaan status ke kode `ApiError` di frontend dijelaskan di [referensi API](api-reference.md#5-error-dan-kode-frontend).

## 6. Upload dan media

| Jenis | Batas | Penyimpanan | URL response |
| --- | --- | --- | --- |
| Foto resep | JPG/JPEG/PNG, maks 5 MB | `storage/app/public/recipes` | `Storage::disk('public')->url()` |
| Avatar pengguna | JPG/JPEG/PNG/WEBP, maks 2 MB | `storage/app/public/avatars` | idem |
| Avatar tim | JPG/JPEG/PNG/WEBP, maks 2 MB | `storage/app/public/avatars` | idem |
| Preset avatar | Nilai path statis | `frontend/public/media/avatars` | path absolut `/media/...` |

Frontend mengompres gambar menjadi data URL, lalu adapter mengubahnya menjadi `Blob` dan mengirim `multipart/form-data`. Untuk `PATCH` multipart, adapter memakai `POST` dengan field `_method=PATCH` karena keterbatasan browser.

Saat resep atau avatar diganti, file lama dihapus dari disk. Jalankan `php artisan storage:link` agar URL publik dapat diakses.

## 7. Lingkungan

| Lingkungan | Frontend | Backend | Data |
| --- | --- | --- | --- |
| Lokal | `npm run dev` di `:5173` | `php artisan serve` di `:8000` | MySQL `resep_ibu`, hasil seeder |
| Unit test frontend | Vitest, `VITE_USE_MOCK=true` | Tidak dipakai | Fixture mock |
| E2E default | Playwright di `:4173` | Tidak dipakai | Fixture mock |
| E2E integrasi | Playwright di `:4173` | Harus aktif di `:8000` | MySQL demo ter-seed |
| CI frontend | Node 22 | Tidak dipakai | Mock |
| CI backend | — | PHP 8.5, MySQL 8.0 | `resep_ibu_backend_test` |

Variabel yang paling sering salah:

| Variabel | Fungsi |
| --- | --- |
| `VITE_USE_MOCK` | `true` memakai fixture; selain itu memakai API |
| `VITE_API_BASE_URL` | Default `/api/v1` |
| `VITE_CSRF_URL` | Default `/sanctum/csrf-cookie` |
| `SANCTUM_STATEFUL_DOMAINS` | Daftar host yang boleh memakai cookie sesi |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang diizinkan |
| `SESSION_DOMAIN` | Harus cocok dengan domain yang dipakai browser |

## 8. Batas sistem saat ini

Bagian ini penting agar tidak menganggap kemampuan yang belum ada sebagai bug.

- **Rate limit** hanya aktif untuk login dan kontak. Rating, komentar, pembuatan resep, dan endpoint admin belum dibatasi per pengguna.
- **Antrean dan email** belum dipakai. Queue dan mail memakai konfigurasi default Laravel; tidak ada job terjadwal.
- **Pencarian** memakai `LIKE`, bukan full-text search. Cukup untuk 24 resep demo, perlu ditinjau untuk katalog besar.
- **Penyimpanan file** memakai disk lokal. Deployment multi-instance memerlukan disk bersama atau object storage.
- **Cache** tidak dipakai untuk data katalog; setiap request membaca database.
- **Soft delete** tidak dipakai. Penghapusan resep, komentar, dan kategori bersifat permanen.
- **Moderasi komentar** manual oleh admin. Komentar baru langsung berstatus `visible`.
- **Metrik kunjungan** tidak ada. Urutan populer memakai kolom `popularity`, bukan jumlah view.
- **Reset password dan verifikasi email** belum tersedia.

## 9. Dokumen terkait

- [Referensi API](api-reference.md)
- [Model data](data-model.md)
- [Arsitektur frontend](frontend-architecture.md)
- [Runbook](../operations/runbook.md)
- [Konvensi pengembangan](../development/conventions.md)
- [Keputusan arsitektur](decisions/)
