# Rencana Backend — Resep Ibu

| Item                  | Nilai                                                         |
| --------------------- | ------------------------------------------------------------- |
| Tanggal review        | 29 November 2026                                              |
| Status                | Draft direvisi setelah review; menunggu persetujuan eksplisit |
| Stack yang diputuskan | Laravel + MySQL                                               |
| Pengembangan          | Backend boleh disiapkan paralel dengan frontend               |
| Batas tugas           | Backend dan dokumen backend saja; integrasi frontend terpisah |

Dokumen ini menyelaraskan rencana backend dengan kontrak terdokumentasi dan implementasi frontend yang diperiksa. Persetujuan rencana backend adalah gerbang untuk membuat issue implementasi dan mulai coding. Pada status saat ini, **belum ada persetujuan eksplisit**, sehingga belum ada issue backend atau kode backend yang dibuat.

## 1. Sumber dan tingkat kepastian

- **CONFIRMED** — terlihat pada implementasi atau status GitHub.
- **DOCUMENTED** — ditetapkan pada dokumen proyek/produk.
- **INFERRED** — terlihat dari alur atau mock, tetapi belum menjadi aturan produksi.
- **UNKNOWN** — belum ditemukan informasinya.
- **DECISION REQUIRED** — perlu disepakati sebelum kontrak terkait dikunci.
- **RECOMMENDATION** — rancangan untuk dibahas, bukan fitur yang otomatis disetujui.

**Sumber yang diperiksa:** [`frontend-architecture.md`](./frontend-architecture.md), [`PRD.md`](../product/PRD.md), [`page-specifications.md`](../design/page-specifications.md), [`open-questions.md`](../audit/open-questions.md), [`issue-traceability.md`](../project/issue-traceability.md), struktur dan route frontend, tipe/repository API, mock repository, fixture, form dan validator. Daftar status/title #1–#24 diperiksa; body issue #20–#24 diperiksa sebagai issue terbuka yang relevan.

**CONFIRMED dari GitHub saat review:** issue #1–#19 closed; #20–#24 open. #20 dan #21 berhubungan dengan admin yang masih dikembangkan; #22–#24 adalah pekerjaan QA/handoff Phase 1. Issue #22 secara eksplisit mengecualikan backend testing. Issues dibaca saja dan tidak diubah.

## 2. Ringkasan project dan perilaku frontend aktual

### Fitur dan alur

**CONFIRMED:** frontend memakai React/TypeScript, repository interface dan mock adapter; data demo berada di `localStorage`. Dokumentasi mencatat fixture awal 24 resep, 7 kategori, 4 pengguna, 6 pesan, dan 3 anggota tim. Belum ada implementasi backend atau adapter HTTP.

- **Publik:** beranda; daftar resep dengan pencarian/filter/sorting/pagination; populer; detail; kategori; Tentang Kami; Kontak.
- **Akun:** login/registrasi/logout, profil, ubah password, resep saya, resep tersimpan.
- **Kontribusi:** pengguna login mengirim resep dan melihatnya di daftar resep sendiri.
- **Admin:** ringkasan dashboard, pengguna, resep/kategori, pesan kontak, Tentang dan tim.
- **Alur utama:** cari resep → detail → simpan; daftar/login → profil atau bagikan resep; kontak → inbox admin.

Route aktual ada di [`frontend/src/app/router.tsx`](../../frontend/src/app/router.tsx). Tipe data dan repository berada di [`frontend/src/lib/api/types.ts`](../../frontend/src/lib/api/types.ts) dan [`frontend/src/lib/api/repositories.ts`](../../frontend/src/lib/api/repositories.ts). Model yang harus didukung API:

- `User`: ID, nama, email, role, bio, avatar, status, tanggal bergabung.
- `Category`: ID, nama, slug, deskripsi, gambar, status, hitungan resep.
- `Recipe`: ID, slug, judul, ringkasan, cerita, category/author ID, gambar, waktu, porsi, difficulty, grup bahan, langkah, status, popularity, `publishedAt`.
- `ContactMessage`: ID, nama, email, subjek, isi, `read`, `createdAt`.
- `AboutContent`, `TeamMember`, `AdminSummary`, dan `Paginated<T>`.

### Perbedaan dokumen dengan kode dan dampaknya

| Topik                                       | Ketentuan terdokumentasi                                                                                    | Perilaku kode aktual                                                                                                                                                                                                   | Dampak/penanganan backend                                                                                                                                                                                                                                                                               |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database                                    | `README.md` dan `AGENTS.md` lama menyebut SQLite.                                                           | Arahan terbaru pemilik menetapkan MySQL.                                                                                                                                                                               | **Keputusan tetap: MySQL.** Catat perbedaan; jangan ubah kedua dokumen tersebut dalam pekerjaan ini dan jangan meminta konfirmasi ulang.                                                                                                                                                                |
| Urutan fase                                 | Pedoman lama dapat dibaca sebagai Phase 1 harus selesai dulu.                                               | Arahan terbaru mengizinkan persiapan backend paralel.                                                                                                                                                                  | Persetujuan plan backend menjadi gerbang; backend mandiri boleh dikerjakan paralel. Integrasi frontend tetap ditunda.                                                                                                                                                                                   |
| Profil/password                             | Kontrak frontend: `PATCH /api/v1/profile`, `PATCH /api/v1/profile/password`.                                | Auth repository memanggil `updateProfile` dan `changePassword`.                                                                                                                                                        | Backend memakai method/path persis di atas, bukan `/me/profile`.                                                                                                                                                                                                                                        |
| Simpan resep                                | Kontrak frontend: `POST` dan `DELETE /api/v1/me/saved/{recipe}`.                                            | Recipe repository menyediakan `save`, `unsave`, `listSaved`.                                                                                                                                                           | Backend memakai path kontrak tersebut; daftar simpan diusulkan sebagai `GET /api/v1/me/saved`.                                                                                                                                                                                                          |
| Pencarian                                   | PRD menyebut pencarian judul; route query frontend: `q`, `kategori`, `urutan`, `halaman`.                   | Mock mencari judul, ringkasan, cerita, judul grup bahan dan item bahan; test mock juga mencari bahan.                                                                                                                  | Perilaku mock lebih luas daripada requirement PRD. Backend sementara mengikuti requirement terdokumentasi: `q` mencari **judul**. Catat agar perbedaan diselesaikan sebelum integrasi; jangan menganggap mock memperbarui keputusan produk.                                                             |
| Cerita resep                                | Spesifikasi halaman menyebut cerita opsional.                                                               | Validator saat ini mewajibkan 20–1.000 karakter; model TypeScript mendeklarasikan `story: string`.                                                                                                                     | Ikuti spesifikasi: kolom boleh `NULL`; response mengubah `null` menjadi string kosong agar sesuai tipe frontend. Form frontend yang lebih ketat tidak diubah.                                                                                                                                           |
| Status resep baru                           | Spesifikasi halaman menyatakan resep hasil submit langsung tampil di publik; tidak ada approval workflow.   | Form mengirim `status: 'active'`; mock repository akan memakai `draft` bila pemanggil tidak memberi status.                                                                                                            | Backend mengikuti requirement produk: kontribusi user baru langsung aktif; abaikan status yang dikirim user. Tidak membuat approval.                                                                                                                                                                    |
| Status publik                               | Hanya resep aktif yang boleh tampil di katalog publik.                                                      | Hook daftar mengirim `status: 'active'`; hook detail menolak status selain aktif. Mock `getBySlug` sendiri dapat mengembalikan nonaktif, lalu hook menyaringnya.                                                       | Backend menyaring status aktif di query dan detail; tidak mengandalkan penyaringan di UI.                                                                                                                                                                                                               |
| Akun nonaktif                               | Akun nonaktif tidak boleh login.                                                                            | Login memberi pesan generik; `getSession` menghapus sesi jika user tidak aktif.                                                                                                                                        | Backend menolak login dan memeriksa status pada request terautentikasi; pesan login tidak membocorkan apakah akun ada/nonaktif.                                                                                                                                                                         |
| Upload foto                                 | Kontrak arsitektur menyebut multipart pada Phase 2; Phase 1 memakai data URL demo.                          | Profil dan tim menerima JPG/PNG/WebP maks 2 MB, dikompresi ke maks 512 px lalu disimpan sebagai data URL di `localStorage`. Pratinjau resep menerima file hingga 5 MB dan menyimpan data URL bila ≤1.500.000 karakter. | Backend menerima file multipart, validasi MIME/ukuran di server, simpan path saja. Integrasi adapter mengganti data URL demo dengan URL publik; jangan menerima data URL sebagai kontrak produksi.                                                                                                      |
| Admin resep/kategori                        | #20 sudah selesai.                                                                                          | `recipes-page.tsx` dan `categories-page.tsx` sudah terhubung ke repository; admin resep memuat 200 item lalu filter di klien; kategori menampilkan hitungan resep aktif dan menolak penghapusan jika masih dipakai.    | Backend menyediakan list admin terfilter/paginasi dan menolak penghapusan kategori yang masih dipakai resep status apa pun.                                                                                                                                                                             |
| Admin pesan/Tentang                         | #21 sudah selesai; penyempurnaan foto dan lencana di #37.                                                   | `AdminMessagesPage` dan `AdminAboutPage` sudah berfungsi: inbox master-detail, status baca, lencana belum dibaca, editor konten, CRUD tim, dan unggah foto demo.                                                       | Endpoint mengikuti kontrak repository yang ada; status baca dipetakan dari `read_at`.                                                                                                                                                                                                                   |
| Status baca pesan                           | Tipe frontend menggunakan `read: boolean`.                                                                  | Mock toggles boolean.                                                                                                                                                                                                  | DB boleh memakai `read_at`; API Resource wajib memetakan `read = read_at !== null`.                                                                                                                                                                                                                     |
| Identitas publik penulis                    | `RecipeDetail` meminta `User` melalui `users.getById`.                                                      | Tipe `User` berisi email/role/status meski halaman detail hanya perlu data publik penulis; halaman admin saat ini memakai row dari daftar, bukan fetch `getById`.                                                      | Endpoint publik hanya boleh mengirim DTO author aman. **Belum ada pemetaan yang disetujui** dari DTO itu ke tipe `User`; jangan membocorkan email atau mengarang nilai untuk memenuhi tipe. Putuskan saat rencana integrasi frontend dibahas.                                                           |
| List kategori/tim                           | Repository kategori dipakai publik dan admin; kontrak `listTeam()` mendukung halaman Tentang.               | Kategori admin memakai `categories.list()` yang sama dengan publik. `listTeam()` dipakai publik dan admin; editor tim sudah berfungsi (#21, #37).                                                                      | API menyediakan koleksi publik aktif dan koleksi admin lengkap. Cara membedakan konteks integrasi belum diputuskan; role admin saja tidak cukup karena admin juga dapat membuka halaman publik.                                                                                                         |
| Pagination/admin list                       | Repository frontend mengembalikan array untuk kategori, user, pesan dan tim; resep memiliki `Paginated<T>`. | Admin resep meminta `perPage: 200` lalu filter di klien; halaman admin lain memuat daftar lalu filter di klien.                                                                                                        | API dapat menyediakan pagination/filter server-side, tetapi adapter harus mengumpulkan halaman untuk method yang mengharapkan array. Ini dapat memengaruhi pengalaman halaman; perubahan UI/repository tidak otomatis disetujui. Batas 100 publik tidak berlaku ke admin; batas admin belum ditetapkan. |
| Upload file melebihi batas persistensi demo | Arsitektur menyebut multipart pada Phase 2.                                                                 | Foto profil/tim dibatasi 2 MB dan dikompresi sebelum disimpan; pratinjau resep menampilkan file hingga 5 MB dan memakai fallback bila data URL terlalu panjang.                                                        | Adapter tidak bisa memulihkan file asli dari fallback. Backend mendukung multipart, tetapi upload asli pada skenario ini memerlukan keputusan/perubahan integrasi agar file tetap tersedia; bukan jaminan yang bisa diberikan adapter saja.                                                             |
| README status Phase 1                       | README sempat menyebut implementasi belum dimulai.                                                          | README sudah diperbarui: Phase 1 selesai dan menautkan laporan QA; #20–#24, #36, dan #37 selesai.                                                                                                                      | Pertahankan README dan traceability sebagai sumber status; perbarui saat Phase 2 dimulai.                                                                                                                                                                                                               |

## 3. Keputusan tetap, asumsi dan hal terbuka

### Keputusan tetap

- **DOCUMENTED melalui arahan terbaru:** Laravel + MySQL; backend boleh dibangun paralel.
- Frontend, `frontend-architecture.md`, issue frontend dan seluruh integrasi tidak diubah.
- Fitur backend dibatasi pada yang dibutuhkan model dan alur frontend; tanpa rating, komentar, analytics/viewer, approval, email balasan, histori versi, atau editor resep admin penuh.
- Kontrak empat endpoint yang eksplisit wajib dipertahankan: `PATCH /api/v1/profile`, `PATCH /api/v1/profile/password`, `POST /api/v1/me/saved/{recipe}`, dan `DELETE /api/v1/me/saved/{recipe}`.

### Hal terbuka untuk ditinjau sebelum issue implementasi

1. **DECISION REQUIRED — arti `publishedAt`.** Mock mengisi waktu saat resep dibuat, termasuk draft. `created_at` dan tanggal publikasi memiliki makna berbeda. Tentukan kapan `published_at` diisi, apakah berubah saat resep diaktifkan kembali, dan dampaknya pada sorting. Jangan menjadikan fallback `published_at ?? created_at` sebagai perilaku permanen tanpa keputusan.
2. **DECISION REQUIRED — pencarian.** PRD menyebut judul, sedangkan kode/test mock mencari lebih banyak field. Plan mengusulkan backend title-only mengikuti PRD; setujui apakah perubahan hasil dari mock ini diterima.
3. **DECISION REQUIRED — cerita opsional.** Spesifikasi halaman menyebut opsional, validator UI mewajibkan 20–1.000 karakter. Tentukan apakah field yang tidak dikirim, `null`, dan `""` diperlakukan sama; backend mengikuti spesifikasi nullable dan respons tetap string sampai keputusan berubah.
4. **DECISION REQUIRED — simpanan resep nonaktif.** Mock dapat menyimpan resep dengan status apa pun dan tetap mengembalikan simpanan meski resep kemudian nonaktif. Tentukan apakah resep nonaktif boleh disimpan, tetap muncul di daftar simpan, dan tetap dapat dilepas.
5. **DECISION REQUIRED — kategori nonaktif.** Tentukan apakah resep aktif di kategori nonaktif boleh ditemukan lewat detail langsung atau daftar simpan. Filter katalog/kategori dan visibilitas detail harus konsisten.
6. **DECISION REQUIRED — batas panjang konten Tentang/tim.** Issue #21 mensyaratkan konten wajib tervalidasi, tetapi batas panjang belum ditetapkan. Tetapkan sebelum validator final dibuat.
7. **UNKNOWN — dump SQL/isi data lama dan hosting/domain**, dicatat dalam [`docs/audit/open-questions.md`](../audit/open-questions.md). Seeder backend bukan migrasi data produksi.
8. **Kebutuhan integrasi mendatang:** consent registrasi dan kontak hanya divalidasi UI, tidak termasuk payload repository; belum ada requirement untuk menyimpan bukti consent. Putuskan sebelum integrasi produksi.

## 4. Arsitektur backend

**RECOMMENDATION:** satu modular monolith Laravel API, MySQL/InnoDB. Tidak perlu microservices atau lapisan repository backend tambahan untuk skala sekarang.

```text
backend/
  app/
    Http/Controllers/Api/V1/{Public,Auth,Me,Admin}/
    Http/Requests/
    Http/Resources/
    Models/
    Policies/
    Services/                 # operasi transaksional lintas model bila diperlukan
  routes/api.php
  database/{migrations,factories,seeders}/
  tests/Feature/
```

- Controllers mengatur HTTP; Form Requests memvalidasi; API Resources memetakan snake_case database ke kontrak JSON camelCase.
- Eloquent Models/relasi menangani query; service dipakai untuk operasi transaksional seperti membuat resep dan semua anak datanya.
- Policies membatasi akses berdasarkan role dan kepemilikan. Guard frontend bukan kontrol keamanan.
- Laravel Sanctum memakai cookie session SPA + CSRF. Cookie/session lebih aman daripada token di `localStorage`; konfigurasi domain/CORS disiapkan backend tetapi integrasi browser belum dilakukan.
- Role pendaftaran selalu `user`; field role/status dari request publik diabaikan. Hash password Laravel; jangan serialisasi password/hash.
- Login/register/contact diberi rate limit. Akun nonaktif ditolak saat login dan akses berikutnya; sesi invalid perlu ditangani saat status berubah.

## 5. Rancangan MySQL

Gunakan `BIGINT UNSIGNED` sebagai ID internal, foreign keys, unique constraints, indeks untuk filter/status/sort, dan `utf8mb4`. API mengirim ID sebagai **string** untuk memenuhi tipe frontend. Status disimpan sebagai nilai terbatas yang divalidasi (`active/inactive`, serta `draft` untuk resep); jangan memakai kolom `ENUM` sebelum versi MySQL ditetapkan.

| Tabel                      | Kolom utama dan aturan                                                                                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                    | `id`, `name`, `email` unik, `password`, `role`, `status`, `bio` nullable, `avatar_path` nullable, timestamps                                                                                                                      |
| `categories`               | `id`, `name`, `slug` unik, `description`, `image_path` nullable, `status`, timestamps                                                                                                                                             |
| `recipes`                  | `id`, `slug` unik, `title`, `excerpt`, `story` nullable, `category_id`, `author_id`, `image_path` nullable, `prep_minutes`, `cook_minutes`, `servings`, `difficulty`, `status`, `popularity`, `published_at` nullable, timestamps |
| `recipe_ingredient_groups` | `id`, `recipe_id`, `title` nullable, `position`                                                                                                                                                                                   |
| `recipe_ingredients`       | `id`, `ingredient_group_id`, `item`, `position`                                                                                                                                                                                   |
| `recipe_steps`             | `id`, `recipe_id`, `body`, `position`                                                                                                                                                                                             |
| `saved_recipes`            | `user_id`, `recipe_id`, `created_at`; unique gabungan `(user_id, recipe_id)`                                                                                                                                                      |
| `contact_messages`         | `id`, `name`, `email`, `subject`, `message`, `read_at` nullable, timestamps                                                                                                                                                       |
| `about_contents`           | Satu record; `title`, `intro`, `story` JSON, `values` JSON, timestamps                                                                                                                                                            |
| `team_members`             | `id`, `name`, `role`, `bio`, `avatar_path` nullable, `status`, `position`, timestamps                                                                                                                                             |

ERD inti:

```mermaid
erDiagram
  USERS ||--o{ RECIPES : menulis
  CATEGORIES ||--o{ RECIPES : mengelompokkan
  RECIPES ||--o{ RECIPE_INGREDIENT_GROUPS : memiliki
  RECIPE_INGREDIENT_GROUPS ||--o{ RECIPE_INGREDIENTS : berisi
  RECIPES ||--o{ RECIPE_STEPS : memiliki
  USERS ||--o{ SAVED_RECIPES : menyimpan
  RECIPES ||--o{ SAVED_RECIPES : disimpan
```

Aturan relasi:

- `category_id` dan `author_id` pada resep menjadi foreign key. Penghapusan kategori yang masih dipakai ditolak baik oleh aplikasi maupun constraint `RESTRICT`.
- Hapus resep menghapus grup bahan, bahan, langkah, dan relasi simpanan terkait dalam transaksi/aturan FK yang jelas.
- Tidak ada penghapusan akun pada UI; admin hanya mengubah status pengguna.
- `recipeCount`, statistik dashboard dan jumlah simpanan dihitung dari query, tidak disimpan sebagai angka duplikat.
- `popularity` adalah skor internal/mock (resep baru mendapat 0), bukan hitungan viewer.
- Gambar disimpan sebagai file pada Laravel Storage; database hanya menyimpan path. Jangan menyalin aset legacy yang lisensinya belum dipastikan.
- Indeks awal yang direkomendasikan: `recipes(status, published_at, id)`, `recipes(status, popularity, title)`, `recipes(category_id, status, published_at)`, `recipes(author_id, created_at)`, `recipe_steps(recipe_id, position)`, `recipe_ingredient_groups(recipe_id, position)`, `recipe_ingredients(ingredient_group_id, position)`, `contact_messages(read_at, created_at)`, `team_members(status, position)`. Sesuaikan setelah query nyata terlihat.

## 6. Kontrak API

### Envelope dan pemetaan umum

**RECOMMENDATION** untuk format yang memenuhi `Paginated<T>` frontend:

```json
{
  "data": [],
  "meta": { "page": 1, "perPage": 12, "total": 24, "totalPages": 2 }
}
```

Resource tunggal: `{"data": {}, "meta": {}}`. Error: `{"message":"Data tidak valid","errors":{"email":["Email sudah dipakai."]}}`.

- Request/response menggunakan nama properti camelCase frontend (`categoryId`, `prepMinutes`, `publishedAt`); database tetap snake_case.
- Adapter HTTP masa depan membentuk `Paginated<T>` dengan `items = response.data`, dan metadata dari `response.meta`.
- ID integer database diserialisasi sebagai string. `categoryId`, `authorId` dan ID relasi juga string.
- `ingredients` menjadi `[{ "items": ["..."] }]` bila grup tak berjudul, dan `[{ "title": "Bumbu", "items": ["..."] }]` bila ada judul. Jangan serialisasi `title: null`, karena tipe frontend `title?: string` tidak menerima null. `steps` menjadi array string sesuai `position`.
- `bio`, `story`, dan path gambar boleh `NULL` di DB bila model mengizinkan. JSON tidak mengirim null untuk properti bertipe string: `bio`/`story` menjadi `""`; `image`/`avatar` menjadi URL/path fallback non-kosong yang telah dikonfigurasi. Untuk gambar upload, kembalikan URL publik; jangan kembalikan data URL mock. Sumber dan URL placeholder harus ditetapkan tanpa menyalin aset yang lisensinya belum jelas.
- `read` dihitung dari `read_at !== null`; `createdAt`, `joinedAt`, serta `publishedAt` (jika ada) menggunakan timestamp ISO 8601.
- `story` nullable di DB dipetakan menjadi `""` pada `Recipe.story` agar tipe frontend tetap `string`; semantik input yang tidak dikirim, `null`, atau string kosong masih perlu diputuskan.
- `publishedAt` pada tipe frontend selalu string, sedangkan database `published_at` diusulkan nullable. API belum dapat memenuhi kedua bentuk tanpa fallback atau perubahan tipe; **jangan menetapkan fallback `created_at` secara otomatis**. Putuskan semantik dan pemetaan sebelum implementasi endpoint.
- Kegagalan Laravel `422` memuat array pesan per field. Adapter meratakan pesan pertama menjadi `ApiError.fields: Record<string,string>`. Error nested Laravel seperti `ingredients.0.items.1` perlu dipetakan ke field agregat `ingredients` (dan `steps.*` ke `steps`) yang dikenal form; aturan ini bagian kontrak adapter, bukan perubahan frontend sekarang. Pemetaan kode: `404 → NOT_FOUND`, `422 → VALIDATION`, `409 → CONFLICT`, `401 → UNAUTHORIZED`, `429/5xx → NOT_AVAILABLE`. `ApiErrorCode` belum punya kode `FORBIDDEN`; `403` harus tetap menjadi error jelas, bukan sukses atau kode yang menyesatkan.
- Pada Sanctum, mutasi menggunakan cookie sesi dan header `X-XSRF-TOKEN` yang diambil dari cookie `XSRF-TOKEN`. `419` berarti token/sesi CSRF kedaluwarsa; tampilkan sebagai error yang jelas dan minta alur CSRF diulang, jangan mengulang mutasi secara tersembunyi.
- Pagination API mengubah state URL frontend: `halaman → page`, `kategori → category`, `urutan → sort`; `q` dipertahankan. Nilai sort tetap `terbaru|populer|az`. Implementasi MySQL pencarian substring `LIKE '%q%'` tidak memakai indeks biasa secara efektif; pada skala sekarang dapat dipakai, sedangkan FULLTEXT hanya dipertimbangkan jika semantiknya cocok dan hasilnya diuji.
- Untuk semua koleksi berpaginasi, `page` mulai dari 1 dan `perPage` wajib dibatasi server. `meta` memuat nilai halaman efektif dan jumlah total. Resep publik memakai filter `q`, `category`, `sort`; daftar admin resep memakai `q`, `status`, `category`; user memakai `q`, `status`; pesan memakai `read=all|read|unread`; kategori/tim memakai `q` dan `status` bila relevan. Default sort koleksi admin belum ditetapkan pada UI; rekomendasi stabil: user/kategori/pesan terbaru terlebih dahulu, tim berdasarkan `position`, dan resep mengikuti tanggal publikasi/pembuatan. Kunci sorting sebelum implementasi agar pagination stabil.
- Pencarian admin `q` diusulkan sebagai pencarian substring case-insensitive pada field nama/judul/email yang relevan untuk halaman itu. Ini rekomendasi implementasi, belum kontrak yang dinyatakan di frontend; tetapkan field tepatnya pada issue implementasi sebelum coding.

### Parameter daftar resep

`GET /api/v1/recipes?q=&category=&sort=&page=&perPage=`

- `q`: string trim; menurut PRD hanya mencari judul (perbedaan mock dijelaskan di atas).
- `category`: slug atau ID kategori; response/front repository memakai `categoryId`.
- `sort`: `terbaru` (default), `populer`, `az`; urutan populer tie-break dengan judul lalu ID untuk hasil stabil.
- `page`: integer mulai 1; di luar rentang dijepit ke halaman terakhir, sesuai mock.
- `perPage`: default 12; homepage meminta 5 populer dan 6 terbaru, populer 10, detail kategori 12. Batas maksimum server **rekomendasi** 100 publik; admin menggunakan endpoint tersendiri.
- Akses publik selalu menyaring `status=active` dan kategori aktif. Admin menggunakan `/admin/recipes` dengan filter `q`, `status`, `category`, `page`, `perPage`.

### Endpoint dan hak akses

`/sanctum/csrf-cookie` adalah route Sanctum dan **di luar** `/api/v1`. Endpoint API lainnya menggunakan prefix `/api/v1`.

| Method dan endpoint                                                                                            | Request / response utama                                                                                                                      | Hak akses                                                   |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `GET /recipes`                                                                                                 | Query di atas; `data` array recipe + `meta` pagination                                                                                        | Publik, aktif saja                                          |
| `GET /recipes/{slug}`                                                                                          | `data` Recipe dengan kategori/authorId/bahan/langkah                                                                                          | Publik, aktif saja; draf/nonaktif 404                       |
| `GET /categories`, `GET /categories/{slug}`                                                                    | Kategori aktif; `recipeCount` dihitung dari resep aktif                                                                                       | Publik                                                      |
| `GET /authors/{id}`                                                                                            | DTO author publik minimal                                                                                                                     | Publik; tidak memuat email/role/status privat               |
| `GET /content/about`, `GET /content/team`                                                                      | AboutContent; anggota tim aktif berurutan                                                                                                     | Publik                                                      |
| `POST /contact`                                                                                                | `{name,email,subject,message}` → ContactMessage dengan `read:false`                                                                           | Publik + rate limit                                         |
| `POST /auth/register`                                                                                          | `{name,email,password}` → User + sesi; role selalu `user`                                                                                     | Publik                                                      |
| `POST /auth/login`                                                                                             | `{email,password}` → User + cookie sesi                                                                                                       | Publik; user aktif saja                                     |
| `GET /auth/me`, `POST /auth/logout`                                                                            | User sesi / mengakhiri sesi                                                                                                                   | Login                                                       |
| `PATCH /profile`                                                                                               | `{name?,email?,bio?,avatar?}` → User yang diperbarui                                                                                          | Login, hanya diri sendiri                                   |
| `PATCH /profile/password`                                                                                      | `{currentPassword,newPassword}` → `data` kosong                                                                                               | Login                                                       |
| `POST /recipes`                                                                                                | CreateRecipeInput tanpa `authorId`; image multipart opsional → Recipe                                                                         | Login; penulis dari sesi; status `active` ditentukan server |
| `GET /me/recipes`                                                                                              | Daftar semua status milik pengguna saat ini                                                                                                   | Login                                                       |
| `GET /me/saved`                                                                                                | Daftar Recipe tersimpan                                                                                                                       | Login                                                       |
| `POST /me/saved/{recipe}`                                                                                      | Menyimpan recipe; sukses idempotent                                                                                                           | Login, user dari sesi                                       |
| `DELETE /me/saved/{recipe}`                                                                                    | Melepas simpan; sukses idempotent                                                                                                             | Login, user dari sesi                                       |
| `GET /admin/users/{id}` (opsional)                                                                             | Detail pengguna admin tanpa password/hash; UI saat ini memakai row dari list, jadi endpoint belum diperlukan untuk method repository yang ada | Admin                                                       |
| `GET /admin/dashboard`                                                                                         | `data` berisi 10 field `AdminSummary` (dirinci di bawah)                                                                                      | Admin                                                       |
| `GET /admin/recipes`, `PATCH /admin/recipes/{id}/status`, `DELETE /admin/recipes/{id}`                         | List menerima `q`, `status`, `category`, `page`, `perPage`; status body `{status}`; hapus recipe                                              | Admin                                                       |
| `DELETE /me/recipes/{id}`                                                                                      | Hapus resep milik pengguna saat ini; ID pemilik diambil dari sesi                                                                             | Login, pemilik saja                                         |
| `GET/POST /admin/categories`, `GET/PATCH/DELETE /admin/categories/{id}`                                        | List menerima `q`, `status`, `page`, `perPage`; CRUD kategori; nama/slug unik; konflik jika masih dipakai                                     | Admin                                                       |
| `GET /admin/users`, `PATCH /admin/users/{id}/status`                                                           | List menerima `q`, `status`, `page`, `perPage`; update status; jangan sertakan password/hash; larang nonaktifkan diri sendiri                 | Admin                                                       |
| `GET /admin/messages`, `GET /admin/messages/{id}`, `PATCH /admin/messages/{id}`, `DELETE /admin/messages/{id}` | List menerima `read=all                                                                                                                       | read                                                        | unread`, `page`, `perPage`; `read`boolean pada request, diserialisasi dari`read_at` | Admin |
| `GET/PUT /admin/content/about`                                                                                 | AboutContent lengkap                                                                                                                          | Admin                                                       |
| `GET/POST /admin/team`, `PATCH/DELETE /admin/team/{id}`                                                        | TeamMember; create tanpa ID, update berdasarkan ID                                                                                            | Admin                                                       |

Endpoint selain yang tercantum eksplisit di plan frontend adalah **RECOMMENDATION** agar semua repository punya operasi yang dapat dipetakan. Empat endpoint profil/password/simpan yang diwajibkan memakai method dan path yang ditetapkan di bagian keputusan tetap.

`AdminSummary` harus mengembalikan seluruh 10 angka dengan nama dan makna yang sama seperti tipe frontend: `recipes`, `activeRecipes`, `draftRecipes`, `categories`, `users`, `activeUsers`, `messages`, `unreadMessages`, `teamMembers`, `savedRecipes`. Semua dihitung dari tabel saat ini; jangan memasukkan jumlah view atau metrik yang tidak ada pada tipe/requirement.

### Pagination untuk repository yang mengharapkan array

Semua endpoint koleksi tetap memakai `data` dan `meta` dengan `page`, `perPage`, `total`, `totalPages`. Repository seperti `categories.list()`, `users.list()`, `contact.list()`, dan `content.listTeam()` saat ini mengharapkan array, bukan `Paginated<T>`. Jika adapter perlu mempertahankan bentuk method yang ada, ia harus mengambil seluruh halaman dan menggabungkan `data` sampai `totalPages`, bukan membuang metadata lalu diam-diam mengembalikan satu halaman. Ini berpotensi mahal untuk data besar; batas ukuran dan/atau perubahan kontrak repository adalah keputusan integrasi yang harus disepakati, bukan perubahan frontend dalam pekerjaan backend ini.

### Bentuk request dan response operasi utama

Semua field JSON request memakai nama frontend camelCase. Response sukses singular memakai `data` resource dan `meta: {}`; response list memakai `data: []` serta metadata pagination. Contoh payload berikut menjelaskan kontrak yang diusulkan, bukan perubahan frontend.

| Operasi                | Request utama                                                                                                                                                                                   | Response `data`                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Register               | `{ "name": "...", "email": "...", "password": "..." }`                                                                                                                                          | User aman (`id`, `name`, `email`, `role`, `bio`, `avatar`, `status`, `joinedAt`); sesi dimulai                                   |
| Login                  | `{ "email": "...", "password": "..." }`                                                                                                                                                         | User aman; sesi cookie dibuat                                                                                                    |
| Update profile         | `{ "name": "...", "email": "...", "bio": "...", "avatar": "/media/avatars/default.webp" }`                                                                                                      | User yang diperbarui; tidak ada password                                                                                         |
| Change password        | `{ "currentPassword": "...", "newPassword": "..." }`                                                                                                                                            | `null`; konfirmasi password tetap validasi klien                                                                                 |
| Create recipe          | `title`, `excerpt`, `story?`, `categoryId`, `prepMinutes`, `cookMinutes`, `servings`, `difficulty`, `ingredients: [{title?,items: string[]}]`, `steps: string[]`, serta file `image?` multipart | Recipe lengkap. `authorId` diambil dari sesi; `status` diabaikan dari request dan ditetapkan `active` sesuai spesifikasi halaman |
| Recipe status          | `{ "status": "active" \| "inactive" \| "draft" }`                                                                                                                                               | Recipe setelah status berubah                                                                                                    |
| Create/update category | `{ "name": "...", "description": "...", "image?": "...", "status?": "active" }`                                                                                                                 | Category dengan slug unik, `recipeCount` terhitung                                                                               |
| Submit contact         | `{ "name": "...", "email": "...", "subject": "...", "message": "..." }`                                                                                                                         | ContactMessage baru, `read: false`; consent tidak disimpan karena tidak dikirim interface                                        |
| Mark contact read      | `{ "read": true }` atau `{ "read": false }`                                                                                                                                                     | ContactMessage; Resource mengubah `read_at` menjadi boolean `read`                                                               |
| Update About           | `{ "title": "...", "intro": "...", "story": ["..."], "values": [{"title":"...","description":"..."}] }`                                                                                         | AboutContent tersimpan                                                                                                           |
| Save team              | `{ "name": "...", "role": "...", "bio": "...", "avatar?": "...", "status?": "active", "order?": 1 }`                                                                                            | TeamMember; update memakai `PATCH` pada ID                                                                                       |
| Update user status     | `{ "status": "active" \| "inactive" }`                                                                                                                                                          | User aman; hash/password tidak pernah dikirim                                                                                    |

### Pemetaan seluruh method repository

| Repository frontend | Method                                                 | Endpoint/pemetaan backend                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recipes`           | `list(query)`                                          | `GET /recipes`; pemanggil admin perlu `GET /admin/recipes`. Signature saat ini tidak membedakan scope dengan eksplisit; adapter perlu memilih konteks dari call/auth dan menguji semua pemanggil.        |
| `recipes`           | `getBySlug(slug)`                                      | `GET /recipes/{slug}`; hanya resep aktif untuk akses publik.                                                                                                                                             |
| `recipes`           | `listByAuthor(authorId)`                               | `GET /me/recipes`; server mengabaikan `authorId` dari klien dan memakai sesi.                                                                                                                            |
| `recipes`           | `create(input, authorId)`                              | `POST /recipes`; server mengabaikan `authorId`, status user baru aktif, image multipart saat integrasi.                                                                                                  |
| `recipes`           | `updateStatus(id,status)`                              | `PATCH /admin/recipes/{id}/status`.                                                                                                                                                                      |
| `recipes`           | `remove(id)`                                           | Owner: `DELETE /me/recipes/{id}`; admin: `DELETE /admin/recipes/{id}`. Adapter perlu memilih endpoint; policy tetap memverifikasi owner/admin.                                                           |
| `recipes`           | `listSaved(userId)`                                    | `GET /me/saved`; `userId` tidak digunakan sebagai otoritas.                                                                                                                                              |
| `recipes`           | `save(userId,recipeId)` / `unsave(...)`                | `POST/DELETE /me/saved/{recipeId}`; `userId` diabaikan, identitas sesi digunakan.                                                                                                                        |
| `categories`        | `list()`                                               | Publik `GET /categories`; admin `GET /admin/categories`. Satu method dipakai dua scope di UI, perlu strategi adapter untuk membedakannya.                                                                |
| `categories`        | `getBySlug(slug)`                                      | `GET /categories/{slug}`, hanya kategori aktif untuk publik.                                                                                                                                             |
| `categories`        | `create(input)` / `update(id,input)` / `remove(id)`    | `POST /admin/categories`, `PATCH/DELETE /admin/categories/{id}`. Slug dibuat unik saat create dan tetap stabil saat rename.                                                                              |
| `users`             | `list()`                                               | `GET /admin/users`.                                                                                                                                                                                      |
| `users`             | `getById(id)`                                          | `GET /authors/{id}` untuk author publik tersanitasi. Endpoint admin detail hanya diperlukan jika UI kelak mengambil detail terpisah; UI sekarang menggunakan row dari `users.list()`.                    |
| `users`             | `updateProfile(id,input)`                              | `PATCH /profile`; `id` tidak menjadi target bebas dan server hanya mengubah user sesi. Tidak ada endpoint publik untuk mengubah user lain.                                                               |
| `users`             | `updateStatus(id,status)`                              | `PATCH /admin/users/{id}/status`.                                                                                                                                                                        |
| `contact`           | `create(input)`                                        | `POST /contact`; payload sesuai CreateContactMessageInput, consent tidak dikirim.                                                                                                                        |
| `contact`           | `list()`                                               | `GET /admin/messages`; admin dashboard mengambil lima pesan terbaru dari hasil terurut/paginasi.                                                                                                         |
| `contact`           | `markRead(id,read?)`                                   | `PATCH /admin/messages/{id}` dengan `{read: read ?? true}`; boolean response diturunkan dari `read_at`.                                                                                                  |
| `contact`           | `remove(id)`                                           | `DELETE /admin/messages/{id}`.                                                                                                                                                                           |
| `content`           | `getAbout()` / `updateAbout(input)`                    | `GET /content/about`; `PUT /admin/content/about`.                                                                                                                                                        |
| `content`           | `listTeam()`                                           | Publik `GET /content/team` aktif; admin perlu `GET /admin/team` semua status. Satu method dipakai di dua konteks sehingga adapter perlu membedakan scope.                                                |
| `content`           | `saveTeam(input)` / `removeTeam(id)`                   | Create `POST /admin/team`; update `PATCH /admin/team/{id}`; delete `DELETE /admin/team/{id}`.                                                                                                            |
| `admin`             | `getSummary()`                                         | `GET /admin/dashboard` → AdminSummary; pesan/resep terbaru diminta melalui repository terpisah sebagaimana halaman aktual.                                                                               |
| `auth`              | `login/register/logout/getSession`                     | `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `GET /auth/me`; register otomatis membuat sesi. `getSession` mengubah respons `401` pada `/auth/me` menjadi `null`, bukan error halaman. |
| `auth`              | `updateProfile(input)` / `changePassword(current,new)` | `PATCH /profile` / `PATCH /profile/password`.                                                                                                                                                            |
| `demo`              | `reset()` / `isPersistent()`                           | Mock/localStorage-only; **tidak ada endpoint backend** dan tidak boleh menjadi reset database produksi.                                                                                                  |

## 7. Validasi, status, autentikasi dan data

### Validasi berdasarkan implementasi saat ini

- **Akun:** nama 2–80, email valid/unik, password minimal 8. Login dan registrasi hanya menerima akun aktif; kegagalan login tetap generik. Password confirmation dan checkbox consent ada di UI tetapi tidak berada di request repository.
- **Profil:** nama 2–80, email unik, bio maksimal 300, avatar berupa preset atau data URL hasil unggahan demo (maks 2 MB sebelum dikompresi di browser). Phase 2 mengganti data URL dengan endpoint upload.
- **Password:** password lama wajib, password baru minimal 8 dan harus berbeda; konfirmasi hanya validasi UI, tidak dikirim ke repository.
- **Resep:** judul 3–100, ringkasan 10–200, cerita aktual 20–1.000 tetapi spesifikasi menandainya opsional, waktu masing-masing 0–1440 dan total harus >0, porsi 1–50, difficulty `mudah|sedang|sulit`, minimal 3 bahan (maks 200 karakter/item), minimal 2 langkah (maks 500 karakter/langkah), kategori harus ada/aktif.
- Aturan cerita minimum 20 karakter berasal dari validator UI, bukan keputusan backend yang telah disetujui. Sampai diputuskan, rancangan backend mengizinkan cerita opsional dan nullable; apakah rentang 20–1.000 juga berlaku bila cerita diisi masih **DECISION REQUIRED**.
- **Gambar resep:** file input menerima JPG/JPEG/PNG, maksimal 5 MB. Backend memeriksa MIME/ukuran dan menyimpan file melalui Storage. Jangan mempercayai nama ekstensi atau data URL klien.
- **Kontak:** nama 2–80, email valid, subjek 4–120, pesan 20–2.000. Checkbox consent wajib di UI tetapi tidak dikirim oleh `CreateContactMessageInput`; backend belum dapat membuktikan consent. Jangan merekam IP atau PII lain tanpa keputusan.
- **Kategori:** nama 3–60, deskripsi 10–200 di form admin yang ada; nama duplikat case-insensitive ditolak mock; slug unik wajib sesuai #20. Kategori dengan resep status apa pun tidak bisa dihapus.
- **Konten/tim:** #21 menuntut konten wajib tidak kosong; batas panjang belum ditetapkan.

### Otorisasi

- Publik: hanya resep/kategori aktif, konten/tim aktif dan author publik tersanitasi.
- Login: profil, perubahan password, resep sendiri, daftar simpanan sendiri.
- Pemilik data: semua mutasi resep milik user harus memverifikasi `author_id` di server; jangan percaya ID user dari body/path.
- Admin: semua data admin termasuk nonaktif, perubahan status, penghapusan, dan konten. Admin tidak dapat menonaktifkan dirinya sendiri.
- Akun nonaktif tidak bisa login dan tidak boleh melanjutkan akses dengan sesi lama.
- Tidak ada user-facing delete account, password reset, email verification, role admin self-registration, atau workflow approval dalam scope ini.

## 8. Tahapan pekerjaan setelah plan disetujui

Backend boleh berjalan paralel dengan frontend. Dependencies backend tidak mengharuskan #20–#24 selesai, tetapi endpoint admin harus mengikuti ruang lingkup issue yang sudah dibaca dan issue frontend tetap tidak diubah.

1. **Persetujuan plan dan issue breakdown.** Kunci keputusan terbuka berdampak skema/API; buat satu issue tracker backend dan issue implementasi yang saling bergantung.
2. **Fondasi backend.** Scaffold Laravel di direktori backend terpisah, konfigurasi MySQL hanya via environment, error envelope, Sanctum/session, test harness. Tidak mengubah frontend.
3. **Skema dan domain.** Migration, model, factory/seeder development-only, relasi, index dan constraints MySQL.
4. **API publik.** Resep, kategori, author aman, konten publik, kontak; query/paginasi dan validation.
5. **Auth dan akun.** Login/register/logout/me, CSRF, profil/password, penolakan user nonaktif.
6. **Kontribusi dan simpanan.** Multipart image sesuai keputusan, create recipe transaction, pemilik resep, saved endpoint idempotent.
7. **Admin.** Dashboard, users, recipes, categories, messages, about/team; policies dan constraints.
8. **Verifikasi mandiri dan dokumentasi.** Pengujian MySQL, API examples, instruksi backend; integrasi frontend issue terpisah di masa depan.

### Pengujian backend mandiri

- Feature tests terhadap MySQL untuk migration, foreign key, unique index, JSON, collation dan query.
- Publikasi: hanya active; slug draf/nonaktif tidak terlihat; kategori count hanya active.
- Pencarian, filter, sort stabil, pagination dan metadata; ukur query katalog dan pastikan eager loading relasi.
- Auth: register tidak dapat menaikkan role/status; email unik; login aktif/nonaktif; logout; sesi akun yang dinonaktifkan; password lama salah.
- Otorisasi: user A tetap dapat membaca resep publik aktif milik user B; user A tidak dapat menghapus resep B atau membaca daftar simpanan B; daftar simpan hanya berasal dari sesi; admin-only endpoints menolak user biasa.
- CRUD kategori: slug/name conflict, delete category terpakai ditolak meskipun resep draf/nonaktif.
- Recipe create: transaksi rollback jika child item gagal; validasi nested groups/steps; image invalid ditolak; status baru sesuai keputusan.
- Saved recipes: pasangan unik, POST/DELETE idempotent, delete recipe membersihkan pivot.
- Contact/content/admin: `read` bool konsisten dengan `read_at`, messages terurut terbaru, konten wajib tidak kosong, admin self-deactivation ditolak.
- Jalankan test service MySQL di CI; jangan mengandalkan SQLite sebagai substitusi untuk test database ini.
- Laravel feature test umumnya menjalankan request tanpa benar-benar menguji middleware CSRF. Tambahkan uji HTTP mandiri terhadap server lokal/staging memakai cookie sesi dan `X-XSRF-TOKEN`, lalu verifikasi request tanpa token atau dengan token usang menghasilkan `419`. Jangan menonaktifkan proteksi CSRF hanya agar test feature lulus.

## 9. Kebutuhan integrasi frontend — nanti, tidak dikerjakan sekarang

Frontend tetap menggunakan mock sampai pekerjaan integrasi disetujui dan dibuatkan issue tersendiri. Perubahan tipe, repository, perilaku, maupun UI frontend **belum disetujui dan bukan prasyarat yang dianggap otomatis** oleh rencana backend ini. Jika integrasi membutuhkan perubahan tersebut, ajukan sebagai keputusan dan lingkup terpisah. Adapter mendatang harus:

1. Memetakan `data[] + meta` ke `Paginated<T>` dan error `message/errors` ke `ApiError`; nested error seperti `ingredients.0.items.1` diringkas ke `ingredients`, dan status `419` ditangani sebagai CSRF/session expired.
2. Mengirim cookies + credentials, mengambil `GET /sanctum/csrf-cookie` (di luar prefix `/api/v1`), membaca cookie `XSRF-TOKEN` dan mengirim nilainya pada header `X-XSRF-TOKEN` untuk request state-changing, serta memetakan sesi via `/api/v1/auth/me`.
3. Mengubah payload image mock yang berupa string/data URL menjadi multipart sesuai kontrak upload.
4. Mengabaikan `authorId`/`userId` dari repository args dan menggunakan identitas sesi.
5. Memisahkan konteks admin/public untuk `categories.list()`, `content.listTeam()`, dan `recipes.list()`. Pemilihan konteks tidak boleh otomatis berdasar role saja karena admin juga dapat menjelajah halaman publik. Kontrak adapter pemisah konteks **belum diputuskan**; `users.getById()` harus memberi DTO author publik yang aman dan tidak memakai response admin.
6. Menghindari kebocoran `email`, `role`, dan `status` saat `users.getById()` mengambil author publik. Tipe `RecipeDetail.author: User` saat ini lebih luas daripada DTO author aman; mungkin diperlukan penyesuaian kontrak frontend pada integrasi nanti, bukan perubahan sekarang.
7. Menyesuaikan daftar admin yang kini meminta hingga 200 item dan memfilter di klien dengan pagination API server-side. Method repository berbentuk array memerlukan pengumpulan seluruh halaman atau keputusan perubahan kontrak; jangan mengembalikan hanya halaman pertama.
8. Memutuskan payload `consent` registrasi/kontak bila perlu dicatat server-side; field ini belum ada pada input repository.

## 10. Status dan langkah berikutnya

- **Plan:** diperbarui untuk memakai MySQL dan pengembangan paralel, menyelaraskan empat endpoint eksplisit, membandingkan docs dengan kode aktual, serta memetakan repository ke API.
- **Persetujuan:** belum diberikan secara eksplisit. Mohon tinjau dokumen ini; setelah disetujui barulah issue tracker dan issue implementasi backend dibuat.
- **Issues frontend:** hanya dibaca; tidak diubah, dikomentari, dilabel, dipindah milestone, atau ditutup.
- **Kode/backend:** fondasi Laravel ada di `backend/` dari issue backend terpisah, tetapi frontend Phase 1 tetap memakai repository mock dan belum terintegrasi ke API.
- **Commit/push:** belum dilakukan. Setelah persetujuan, commit harus memilih file backend secara spesifik dan memeriksa seluruh commit yang akan dipush agar tidak mempublikasikan perubahan frontend atau pekerjaan orang lain.

### Prosedur isolasi issue, commit, dan push setelah persetujuan

1. Periksa `git status`, staged diff, unstaged diff, branch aktif, remote dan riwayat commit keluar sebelum membuat issue implementasi atau mengubah file. Jangan ubah staging/isi pekerjaan frontend atau pengguna.
2. Jika worktree/branch memuat perubahan frontend, staging bercampur, atau commit frontend yang belum dipush, kerjakan pada worktree/branch terpisah dari baseline remote yang telah diverifikasi. Branch baru dari `HEAD` tidak cukup bila riwayatnya membawa commit frontend yang belum boleh dipublikasikan.
3. Buat issue backend utama dan issue implementasi dengan konteks mandiri, dependency, acceptance criteria, uji, keputusan terbuka, serta batasan Laravel + MySQL, frontend tidak berubah, integrasi ditunda. Jangan mengedit atau mengomentari issue frontend.
4. Stage file backend yang dipilih secara eksplisit; jangan gunakan `git add .`, `git add -A`, `git add --all`, `git commit -a`, atau `git commit -am`. Periksa staged diff agar tidak ada file lain.
5. Sebelum push, periksa seluruh commit di depan branch remote dan file diff setiap commit. Push hanya branch tujuan eksplisit dan hanya jika seluruh commit keluar berisi backend scope. Jangan force-push atau merge.
6. Tambahkan komentar hanya pada issue backend dengan ringkasan, hasil test, commit/PR. Tutup hanya issue backend yang seluruh acceptance criteria dan dependensinya penuhi; jangan pernah menyebut issue frontend dalam kata kunci auto-close.
