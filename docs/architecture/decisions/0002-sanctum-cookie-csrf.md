# ADR-0002: Autentikasi SPA dengan cookie Sanctum

**Status:** diterima
**Tanggal:** 29 November 2026
**Konteks:** Frontend dan backend berjalan di origin berbeda saat pengembangan.

## Keputusan

Gunakan session cookie Laravel melalui Sanctum, bukan personal access token. API dianggap first-party SPA.

- `bootstrap/app.php` memanggil `$middleware->statefulApi()`.
- Frontend mengirim `credentials: 'include'`.
- Cookie CSRF diambil dari `/sanctum/csrf-cookie` dan dikirim sebagai `X-XSRF-TOKEN`.
- `SANCTUM_STATEFUL_DOMAINS` memuat host frontend dan backend.
- `CORS_ALLOWED_ORIGINS` memuat origin frontend dengan `supports_credentials: true`.

## Alasan

- Cookie `HttpOnly` tidak dapat dibaca JavaScript, sehingga mengurangi risiko pencurian token.
- CSRF token memberikan perlindungan tambahan untuk request yang mengubah data.
- Session dapat dicabut server-side saat akun dinonaktifkan.
- Tidak perlu menyimpan token di `localStorage`.

## Konsekuensi

- Frontend dan backend harus berbagi domain atau domain induk yang diizinkan.
- Setiap request tulis memerlukan bootstrap CSRF dan penanganan `419`.
- Deployment lintas domain memerlukan konfigurasi cookie dan CORS yang benar.
- Personal access token tidak tersedia untuk klien non-browser.

## Alternatif yang ditolak

- **Bearer token di `localStorage`.** Rentan XSS dan tidak dapat dicabut seketika.
- **JWT stateless.** Menambah kompleksitas dan tetap menyimpan token di sisi klien.
- **Session berbasis file.** CI dan deployment multi-instance lebih sulit; proyek memakai driver database.

## Rujukan

- `backend/bootstrap/app.php`
- `backend/config/cors.php`
- `backend/routes/api.php`
- `frontend/src/lib/api/http/client.ts`
