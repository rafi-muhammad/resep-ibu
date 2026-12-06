# Referensi API

API Resep Ibu adalah Laravel 13 dengan prefix `/api/v1`. Semua response JSON memakai envelope yang sama, dan autentikasi memakai cookie sesi Sanctum.

Dokumen ini diturunkan dari `backend/routes/api.php`, FormRequest, controller, dan resource. Jika kode berubah, perbarui dokumen ini pada commit yang sama.

Terakhir diverifikasi: 6 Desember 2026.

## 1. Dasar

| Item | Nilai |
| --- | --- |
| Base URL lokal | `http://127.0.0.1:8000/api/v1` |
| Health check | `GET /up` |
| Format | JSON; upload memakai `multipart/form-data` |
| Autentikasi | Cookie sesi Sanctum + CSRF |
| ID | Dikirim sebagai string |
| Waktu | ISO 8601, contoh `2026-12-06T10:15:00+07:00` |

Response sukses:

```json
{
  "data": {},
  "meta": {}
}
```

Response daftar:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "perPage": 12,
    "total": 24,
    "totalPages": 2
  }
}
```

`perPage` admin maksimum 200; endpoint publik maksimum 100. Bila `page` melebihi jumlah halaman, server mengembalikan halaman terakhir.

## 2. Autentikasi dan CSRF

Urutan yang dipakai frontend:

1. `GET /sanctum/csrf-cookie` dengan `credentials: 'include'`.
2. Ambil cookie `XSRF-TOKEN`, decode, kirim sebagai header `X-XSRF-TOKEN`.
3. Kirim request dengan cookie sesi dan header tersebut.

Contoh dengan `fetch`:

```js
await fetch('http://127.0.0.1:8000/sanctum/csrf-cookie', {
  credentials: 'include',
  headers: { Accept: 'application/json' },
})

const token = decodeURIComponent(
  document.cookie
    .split('; ')
    .find((entry) => entry.startsWith('XSRF-TOKEN='))
    .slice('XSRF-TOKEN='.length),
)

await fetch('http://127.0.0.1:8000/api/v1/auth/login', {
  method: 'POST',
  credentials: 'include',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-XSRF-TOKEN': token,
  },
  body: JSON.stringify({ email: 'pembaca1@resepibu.id', password: 'resepibu123' }),
})
```

Catatan:

- Endpoint publik `GET` tidak memerlukan CSRF.
- Request yang mengubah state memerlukan cookie dan header CSRF.
- Jika token kedaluwarsa, server membalas `419`; ambil cookie baru lalu ulangi sekali.
- `SANCTUM_STATEFUL_DOMAINS` harus memuat host frontend dan backend.
- Login dibatasi 5 percobaan per menit per kombinasi email dan IP.

## 3. Matriks akses

| Kelompok | Akses |
| --- | --- |
| Katalog, kategori, penulis, konten, komentar publik, kontak | Publik |
| Profil, resep milik, simpanan, rating, tulis komentar | Login dengan akun `active` |
| `/admin/*` | Login dengan `role = admin` dan akun `active` |

Akun nonaktif yang masih memiliki sesi akan diputus dan menerima `401`.

## 4. Endpoint publik

### 4.1 Daftar resep

`GET /recipes`

| Query | Tipe | Catatan |
| --- | --- | --- |
| `q` | string, maks 100 | Mencari judul, ringkasan, cerita, judul grup bahan, dan nama bahan |
| `category` | string | Slug atau ID kategori aktif |
| `sort` | `terbaru`, `populer`, `az` | Default `terbaru` |
| `page` | integer ≥ 1 | |
| `perPage` | integer 1–100 | Default 12 |

Hanya resep `active` dalam kategori `active` yang dikembalikan. Setiap item memuat `rating`, `ratingCount`, dan `viewerRating` (null untuk tamu).

```json
{
  "data": [
    {
      "id": "1",
      "slug": "rendang-daging-sapi",
      "title": "Rendang Daging Sapi",
      "excerpt": "Rendang empuk dengan bumbu meresap.",
      "story": "…",
      "categoryId": "1",
      "authorId": "3",
      "image": "/media/recipes/rendang-daging-sapi.webp",
      "prepMinutes": 30,
      "cookMinutes": 180,
      "servings": 6,
      "difficulty": "sedang",
      "ingredients": [{ "title": "Bumbu halus", "items": ["…"] }],
      "steps": ["…"],
      "status": "active",
      "popularity": 98,
      "rating": 4.5,
      "ratingCount": 2,
      "viewerRating": null,
      "publishedAt": "2026-11-20T09:00:00+07:00"
    }
  ],
  "meta": { "page": 1, "perPage": 12, "total": 24, "totalPages": 2 }
}
```

Error: `422` bila parameter tidak valid.

### 4.2 Detail resep

`GET /recipes/{slug}`

Mengembalikan satu `RecipeResource` dengan `viewerRating` bila pengguna login. Resep nonaktif atau kategori nonaktif menghasilkan `404`.

### 4.3 Komentar publik

`GET /recipes/{slug}/comments`

| Query | Default | Batas |
| --- | --- | --- |
| `page` | 1 | ≥ 1 |
| `perPage` | 5 | 1–50 (dipotong server) |

Hanya komentar `visible`, urut terbaru. Setiap item memuat `author` tanpa email, role, atau status.

```json
{
  "data": [
    {
      "id": "1",
      "recipeId": "1",
      "authorId": "2",
      "author": { "id": "2", "name": "Pembaca Satu", "avatar": "/media/avatars/preset-1.webp" },
      "body": "Rendangnya kaya rempah.",
      "status": "visible",
      "createdAt": "2026-12-01T10:00:00+07:00",
      "updatedAt": "2026-12-01T10:00:00+07:00"
    }
  ],
  "meta": { "page": 1, "perPage": 5, "total": 2, "totalPages": 1 }
}
```

### 4.4 Kategori

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/categories` | Kategori aktif, `recipeCount` hanya menghitung resep aktif |
| `GET` | `/categories/{slug}` | Satu kategori aktif |

Keduanya mendukung `page` dan `perPage` (1–100, default 12). Kategori nonaktif menghasilkan `404`.

### 4.5 Penulis

`GET /authors/{id}`

Mengembalikan `{ id, name, avatar }`. Penulis hanya ditemukan bila memiliki minimal satu resep aktif dalam kategori aktif; selain itu `404`.

### 4.6 Konten

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/content/about` | Judul, intro, cerita, dan nilai |
| `GET` | `/content/team` | Anggota tim aktif, urut `position`; mendukung pagination |

`/content/about` membalas `404` bila baris konten belum dibuat.

### 4.7 Kontak

`POST /contact`

Publik, dibatasi 5 permintaan per menit per IP. Tidak memerlukan login.

```json
{
  "name": "Nama Pengirim",
  "email": "pengirim@example.com",
  "topic": "pertanyaan-resep",
  "subject": "Pertanyaan tentang takaran",
  "message": "Pesan minimal dua puluh karakter."
}
```

| Field | Aturan |
| --- | --- |
| `name` | 2–80 karakter |
| `email` | format email, maks 255 |
| `topic` | `pertanyaan-resep`, `saran-fitur`, `laporan-kesalahan`, `kerja-sama`, `lainnya` |
| `subject` | 4–120 karakter |
| `message` | 20–2.000 karakter |

Berhasil: `201` dengan data pesan dan `read: false`.

## 5. Error dan kode frontend

| Status | Arti | `ApiError.code` di frontend |
| --- | --- | --- |
| `400` | Permintaan tidak valid | `VALIDATION` |
| `401` | Belum login, sesi berakhir, atau akun nonaktif | `UNAUTHORIZED` |
| `403` | Tidak memiliki izin | `FORBIDDEN` |
| `404` | Data tidak ditemukan | `NOT_FOUND` |
| `405` | Metode tidak didukung | `NOT_AVAILABLE` |
| `409` | Konflik data, misalnya kategori masih dipakai | `CONFLICT` |
| `419` | CSRF kedaluwarsa | `CSRF` |
| `422` | Validasi gagal | `VALIDATION` dengan `fields` |
| `429` | Rate limit | `RATE_LIMIT` dengan `retryAfter` |
| `500`, `502` | Kesalahan server | `SERVER` |
| `503`, `504` | Layanan tidak tersedia | `UNAVAILABLE` |
| — | Gagal jaringan | `NETWORK` |
| — | Timeout 20 detik | `TIMEOUT` |

Bentuk error validasi:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "score": ["Nilai rating harus antara 1 dan 5."]
  }
}
```

Frontend hanya memakai pesan pertama per field. Pesan validasi mengikuti locale aplikasi (`id`).

## 6. Endpoint pengguna

Semua endpoint di bagian ini memerlukan sesi aktif dengan akun `active`.

### 6.1 Registrasi

`POST /auth/register`

```json
{ "name": "Nama Baru", "email": "baru@example.com", "password": "rahasia123" }
```

Aturan: nama 2–80, email valid dan unik, password minimal 8 karakter. Akun baru selalu `role = user` dan `status = active`. Berhasil: `201`, pengguna langsung login.

### 6.2 Login

`POST /auth/login`

```json
{ "email": "pembaca1@resepibu.id", "password": "resepibu123" }
```

Berhasil: `200` dengan `UserResource`. Gagal: `401` dengan pesan umum yang tidak membedakan email salah, password salah, atau akun nonaktif. Dibatasi 5 percobaan per menit.

### 6.3 Sesi

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/auth/me` | Mengembalikan pengguna aktif; `401` bila belum login |
| `POST` | `/auth/logout` | Menghapus sesi dan merotasi token CSRF |

`logout` mengembalikan `data: null`.

### 6.4 Profil

`PATCH /profile`

Menerima JSON atau `multipart/form-data`. Untuk multipart, frontend mengirim `POST` dengan `_method=PATCH`.

| Field | Aturan |
| --- | --- |
| `name` | opsional, 2–80 |
| `email` | opsional, valid, unik selain milik sendiri |
| `bio` | opsional, maks 300 |
| `avatar` | path preset yang diizinkan, atau file JPG/JPEG/PNG/WEBP maks 2 MB |

Preset: `/media/avatars/default.webp`, `preset-1.webp`, `preset-2.webp`, `preset-3.webp`. File lama dihapus setelah unggahan berhasil.

`PATCH /profile/password`

```json
{ "currentPassword": "lama1234", "newPassword": "baru1234" }
```

Password baru minimal 8 karakter dan harus berbeda dari yang lama. Password lama salah menghasilkan `422` pada field `currentPassword`. Berhasil: `data: null` dan sesi diregenerasi.

### 6.5 Membuat resep

`POST /recipes`

Menerima JSON atau `multipart/form-data` bila menyertakan gambar.

| Field | Aturan |
| --- | --- |
| `title` | 3–100 karakter |
| `excerpt` | 10–200 karakter |
| `story` | 20–1.000 karakter |
| `categoryId` | ID kategori `active` |
| `prepMinutes`, `cookMinutes` | 0–1440; total keduanya harus > 0 |
| `servings` | 1–50 |
| `difficulty` | `mudah`, `sedang`, `sulit` |
| `ingredients` | minimal 1 grup, tiap grup minimal 1 item; total item minimal 3 |
| `ingredients[].title` | opsional, maks 255 |
| `ingredients[].items[]` | string, maks 200 |
| `steps` | minimal 2 langkah, tiap langkah maks 500 |
| `image` | opsional, JPG/JPEG/PNG, maks 5 MB |

Resep baru dibuat dengan status `active` dan `published_at` diisi. Penulis diambil dari sesi, bukan dari body. Berhasil: `201` dengan `RecipeResource`.

### 6.6 Resep milik pengguna

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/me/recipes` | Resep milik pengguna, semua status, urut terbaru |
| `DELETE` | `/me/recipes/{id}` | Hapus resep milik sendiri; `404` bila bukan miliknya |

Daftar mendukung `page` dan `perPage` (1–100, default 12).

### 6.7 Resep tersimpan

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/me/saved` | Resep yang disimpan pengguna, urut ID |
| `POST` | `/me/saved/{recipe}` | Simpan; idempoten |
| `DELETE` | `/me/saved/{recipe}` | Lepas simpan; idempoten |

Menyimpan resep nonaktif atau dari kategori nonaktif menghasilkan `404`. Berhasil: `data: null`.

### 6.8 Rating

`POST /recipes/{slug}/ratings`

```json
{ "score": 5 }
```

- `score` harus bilangan bulat 1–5.
- Satu pengguna satu penilaian per resep; nilai baru memperbarui baris lama.
- Penulis resep sendiri mendapat `403`.
- Resep atau kategori nonaktif mendapat `404`.
- Berhasil: `201` saat pertama kali, `200` saat memperbarui. Response berisi `RecipeResource` terbaru.

`DELETE /recipes/{slug}/ratings`

Menghapus penilaian pengguna dan mengembalikan `RecipeResource` dengan `viewerRating: null`. Endpoint ini tetap bekerja meski resep sudah tidak aktif.

### 6.9 Komentar

| Method | Path | Akses | Body |
| --- | --- | --- | --- |
| `POST` | `/recipes/{slug}/comments` | Pengguna aktif | `{ "body": "..." }` |
| `PATCH` | `/comments/{id}` | Penulis | `{ "body": "..." }` |
| `DELETE` | `/comments/{id}` | Penulis atau admin | — |

`body` 3–1.000 karakter setelah dipangkas. Komentar baru langsung `visible`. Mengubah komentar orang lain menghasilkan `403`. Menghapus mengembalikan `data: null`.

## 7. Endpoint admin

Semua endpoint memerlukan `role = admin`. List admin menerima `page` dan `perPage` (1–200, default 25).

### 7.1 Dashboard

`GET /admin/dashboard`

```json
{
  "data": {
    "recipes": 24,
    "activeRecipes": 21,
    "draftRecipes": 2,
    "categories": 7,
    "users": 4,
    "activeUsers": 3,
    "messages": 6,
    "unreadMessages": 3,
    "teamMembers": 3,
    "savedRecipes": 5
  }
}
```

Angka dihitung langsung dari tabel, bukan disimpan.

### 7.2 Resep

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/admin/recipes` | Filter `q`, `status=all\|active\|inactive\|draft`, `category` |
| `PATCH` | `/admin/recipes/{id}/status` | Body `{ "status": "active" }` |
| `DELETE` | `/admin/recipes/{id}` | Hapus permanen |

Saat status diubah menjadi `active` dan `published_at` masih null, server mengisinya dengan waktu sekarang.

### 7.3 Kategori

| Method | Path | Body |
| --- | --- | --- |
| `GET` | `/admin/categories` | Filter `q`, `status=all\|active\|inactive` |
| `GET` | `/admin/categories/{id}` | — |
| `POST` | `/admin/categories` | `{ name, description, status? }` |
| `PATCH` | `/admin/categories/{id}` | Field yang ingin diubah |
| `DELETE` | `/admin/categories/{id}` | — |

`name` 3–60 dan `description` 10–200. Nama dibandingkan tanpa membedakan huruf besar/kecil. Nama duplikat menghasilkan `409`. Kategori yang masih dipakai resep tidak dapat dihapus (`409`).

### 7.4 Pengguna

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/admin/users` | Filter `q`, `status=all\|active\|inactive` |
| `PATCH` | `/admin/users/{id}/status` | `{ "status": "active" }` atau `inactive` |

Admin tidak dapat menonaktifkan akunnya sendiri (`422`).

### 7.5 Pesan kontak

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/admin/messages` | Filter `read=all\|read\|unread` |
| `GET` | `/admin/messages/{id}` | Detail |
| `PATCH` | `/admin/messages/{id}` | `{ "read": true }` |
| `DELETE` | `/admin/messages/{id}` | Hapus permanen |

### 7.6 Moderasi komentar

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/admin/comments` | Filter `q` (isi, nama pengguna, judul resep) dan `status=all\|visible\|hidden` |
| `PATCH` | `/admin/comments/{id}` | `{ "status": "hidden" }` |
| `DELETE` | `/admin/comments/{id}` | Hapus permanen |

Response admin menyertakan `recipe: { id, slug, title }` dan `author` lengkap sesuai `AuthorResource`.

### 7.7 Tim

| Method | Path | Body |
| --- | --- | --- |
| `GET` | `/admin/team` | Filter `q`, `status=all\|active\|inactive` |
| `POST` | `/admin/team` | `name`, `role`, `bio?`, `avatar?`, `status?`, `order?` |
| `PATCH` | `/admin/team/{id}` | Field yang ingin diubah |
| `DELETE` | `/admin/team/{id}` | Hapus anggota dan avatar unggahannya |

`name` dan `role` 3–60, `bio` maks 240. `avatar` boleh path preset atau file JPG/JPEG/PNG/WEBP maks 2 MB. Untuk update multipart, gunakan `POST` dengan `_method=PATCH`.

### 7.8 Konten tentang

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/admin/content/about` | Baca konten |
| `PUT` | `/admin/content/about` | Ganti seluruh konten |

Body: `title` 3–80, `intro` 10–300, `story` array 1–20 item (tiap item 10–400), `values` array 1–6 item `{ title: 2–40, description: 5–160 }`.

## 8. Ringkasan endpoint

| Method | Path | Akses |
| --- | --- | --- |
| `POST` | `/auth/register` | Publik |
| `POST` | `/auth/login` | Publik, rate limited |
| `GET` | `/auth/me` | Login |
| `POST` | `/auth/logout` | Login |
| `PATCH` | `/profile` | Login |
| `PATCH` | `/profile/password` | Login |
| `GET` | `/recipes` | Publik |
| `GET` | `/recipes/{slug}` | Publik |
| `POST` | `/recipes` | Login |
| `GET` | `/recipes/{slug}/comments` | Publik |
| `POST` | `/recipes/{slug}/comments` | Login |
| `PATCH` | `/comments/{id}` | Penulis |
| `DELETE` | `/comments/{id}` | Penulis atau admin |
| `POST` | `/recipes/{slug}/ratings` | Login |
| `DELETE` | `/recipes/{slug}/ratings` | Login |
| `GET` | `/categories` | Publik |
| `GET` | `/categories/{slug}` | Publik |
| `GET` | `/authors/{id}` | Publik |
| `GET` | `/content/about` | Publik |
| `GET` | `/content/team` | Publik |
| `POST` | `/contact` | Publik, rate limited |
| `GET` | `/me/recipes` | Login |
| `DELETE` | `/me/recipes/{id}` | Login |
| `GET` | `/me/saved` | Login |
| `POST` | `/me/saved/{recipe}` | Login |
| `DELETE` | `/me/saved/{recipe}` | Login |
| `GET` | `/admin/dashboard` | Admin |
| `GET` | `/admin/recipes` | Admin |
| `PATCH` | `/admin/recipes/{id}/status` | Admin |
| `DELETE` | `/admin/recipes/{id}` | Admin |
| `GET` | `/admin/categories` | Admin |
| `POST` | `/admin/categories` | Admin |
| `GET` | `/admin/categories/{id}` | Admin |
| `PATCH` | `/admin/categories/{id}` | Admin |
| `DELETE` | `/admin/categories/{id}` | Admin |
| `GET` | `/admin/users` | Admin |
| `PATCH` | `/admin/users/{id}/status` | Admin |
| `GET` | `/admin/messages` | Admin |
| `GET` | `/admin/messages/{id}` | Admin |
| `PATCH` | `/admin/messages/{id}` | Admin |
| `DELETE` | `/admin/messages/{id}` | Admin |
| `GET` | `/admin/comments` | Admin |
| `PATCH` | `/admin/comments/{id}` | Admin |
| `DELETE` | `/admin/comments/{id}` | Admin |
| `GET` | `/admin/team` | Admin |
| `POST` | `/admin/team` | Admin |
| `PATCH` | `/admin/team/{id}` | Admin |
| `DELETE` | `/admin/team/{id}` | Admin |
| `GET` | `/admin/content/about` | Admin |
| `PUT` | `/admin/content/about` | Admin |
