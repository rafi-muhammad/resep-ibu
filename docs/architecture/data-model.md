# Model Data

Dokumen ini menjelaskan skema MySQL yang dipakai API, relasi antar tabel, aturan yang dijaga aplikasi, dan pemetaan ke tipe frontend. Sumber kebenaran tetap file migrasi di `backend/database/migrations`.

Terakhir diverifikasi: 6 Desember 2026.

## 1. Prinsip

- Nama tabel dan kolom memakai `snake_case`; nama di API memakai `camelCase`.
- Primary key berupa unsigned big integer, kecuali `about_contents` yang memakai satu baris dengan `id = 1`.
- ID dikirim ke frontend sebagai string agar aman untuk JavaScript.
- Waktu disimpan sebagai timestamp dan dikirim dalam format ISO 8601.
- Penghapusan permanen; tidak ada kolom `deleted_at`.
- Relasi anak memakai `ON DELETE CASCADE`; relasi yang harus dipertahankan memakai `RESTRICT`.

## 2. ERD

```mermaid
erDiagram
    users ||--o{ recipes : "author_id"
    users ||--o{ ratings : ""
    users ||--o{ recipe_comments : ""
    users ||--o{ saved_recipes : ""
    categories ||--o{ recipes : ""
    recipes ||--o{ recipe_ingredient_groups : ""
    recipe_ingredient_groups ||--o{ recipe_ingredients : ""
    recipes ||--o{ recipe_steps : ""
    recipes ||--o{ ratings : ""
    recipes ||--o{ recipe_comments : ""
    recipes ||--o{ saved_recipes : ""
```

Tabel `contact_messages`, `about_contents`, dan `team_members` berdiri sendiri tanpa foreign key.

## 3. Pengguna

### `users`

| Kolom | Tipe | Aturan | Catatan |
| --- | --- | --- | --- |
| `id` | bigint unsigned | PK | |
| `name` | varchar(255) | wajib | 2–80 karakter di validasi |
| `email` | varchar(255) | unik | disimpan huruf kecil |
| `email_verified_at` | timestamp | nullable | belum dipakai di alur |
| `password` | varchar(255) | wajib | hashed otomatis oleh cast `hashed` |
| `role` | varchar(20) | default `user` | nilai yang dipakai: `user`, `admin` |
| `status` | varchar(20) | default `active`, indeks | nilai yang dipakai: `active`, `inactive` |
| `bio` | varchar(300) | nullable | |
| `avatar_path` | varchar(255) | nullable | path preset atau file di disk `public` |
| `remember_token` | varchar(100) | nullable | tidak dipakai frontend |
| `created_at`, `updated_at` | timestamp | | `created_at` dipetakan ke `joinedAt` |

Catatan: middleware dan login memeriksa `status`; nilai selain `active` dianggap tidak boleh masuk. Peran diperiksa oleh `EnsureAdmin`.

### Tabel infrastruktur Laravel

`password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, dan `failed_jobs` dibuat oleh migrasi bawaan. Tidak ada tabel ini yang diekspos ke API. Session driverdefault adalah `database`, sehingga sesi login tersimpan di `sessions`.

## 4. Katalog

### `categories`

| Kolom | Tipe | Aturan | Catatan |
| --- | --- | --- | --- |
| `id` | bigint unsigned | PK | |
| `name` | varchar(60) | unik | perbandingan duplikat memakai `LOWER(name)` di aplikasi |
| `slug` | varchar(120) | unik | dibuat dari nama, diberi sufiks bila bentrok |
| `description` | varchar(200) | wajib | |
| `image_path` | varchar(255) | nullable | fallback `/media/categories/{slug}.webp` |
| `status` | varchar(20) | default `active`, indeks | `active`, `inactive` |
| `created_at`, `updated_at` | timestamp | | |

Kategori tidak dapat dihapus selama masih memiliki resep. API membalas `409`, dan foreign key memakai `RESTRICT` sebagai pengaman terakhir.

### `recipes`

| Kolom | Tipe | Aturan | Catatan |
| --- | --- | --- | --- |
| `id` | bigint unsigned | PK | |
| `slug` | varchar(160) | unik | dibuat dari judul |
| `title` | varchar(100) | wajib | |
| `excerpt` | varchar(200) | wajib | |
| `story` | text | nullable | dikirim sebagai string kosong bila null |
| `category_id` | bigint unsigned | FK `categories`, restrict | |
| `author_id` | bigint unsigned | FK `users`, restrict | |
| `image_path` | varchar(255) | nullable | fallback `/media/recipes/{slug}.webp` |
| `prep_minutes` | smallint unsigned | wajib | 0–1440 |
| `cook_minutes` | smallint unsigned | wajib | 0–1440 |
| `servings` | tinyint unsigned | wajib | 1–50 |
| `difficulty` | varchar(20) | wajib | `mudah`, `sedang`, `sulit` |
| `status` | varchar(20) | default `active` | `active`, `inactive`, `draft` |
| `popularity` | int unsigned | default 0 | dasar urutan `populer` |
| `published_at` | timestamp | nullable | diisi saat resep pertama kali aktif |
| `created_at`, `updated_at` | timestamp | | |

Indeks:

| Indeks | Dipakai untuk |
| --- | --- |
| `status, published_at, id` | daftar publik urutan terbaru |
| `status, popularity, title` | daftar publik urutan populer |
| `category_id, status, published_at` | daftar per kategori |
| `author_id, created_at` | daftar resep milik pengguna |

### `recipe_ingredient_groups`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `recipe_id` | bigint unsigned | FK `recipes`, cascade |
| `title` | varchar(255) | nullable; contoh "Bumbu halus" |
| `position` | smallint unsigned | urutan tampil |
| `created_at`, `updated_at` | timestamp | |

Indeks `recipe_id, position`. Grup tanpa judul dikirim ke frontend sebagai objek tanpa properti `title`.

### `recipe_ingredients`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `ingredient_group_id` | bigint unsigned | FK `recipe_ingredient_groups`, cascade |
| `item` | varchar(200) | teks bahan |
| `position` | smallint unsigned | urutan tampil |
| `created_at`, `updated_at` | timestamp | |

Indeks `ingredient_group_id, position`.

### `recipe_steps`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `recipe_id` | bigint unsigned | FK `recipes`, cascade |
| `body` | varchar(500) | satu langkah |
| `position` | smallint unsigned | urutan tampil |
| `created_at`, `updated_at` | timestamp | |

Indeks `recipe_id, position`.

## 5. Interaksi pengguna

### `ratings`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `recipe_id` | bigint unsigned | FK `recipes`, cascade |
| `user_id` | bigint unsigned | FK `users`, cascade |
| `score` | tinyint unsigned | 1–5, divalidasi di FormRequest |
| `created_at`, `updated_at` | timestamp | |

Unique `recipe_id, user_id` menjamin satu penilaian per pengguna per resep. Penilaian ulang memakai `updateOrCreate`, sehingga baris yang sama diperbarui.

Agregat tidak disimpan di tabel resep. Setiap query yang membutuhkan rating memakai `withAvg('ratings', 'score')` dan `withCount('ratings')`. Untuk satu resep, `loadAvg` dan `loadCount` dipakai setelah query.

### `recipe_comments`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `recipe_id` | bigint unsigned | FK `recipes`, cascade |
| `user_id` | bigint unsigned | FK `users`, cascade |
| `body` | text | 3–1.000 karakter setelah dipangkas |
| `status` | varchar(20) | default `visible`; nilai `visible` atau `hidden` |
| `created_at`, `updated_at` | timestamp | |

Indeks `recipe_id, status, created_at` mendukung daftar komentar publik. Komentar publik diurutkan `created_at DESC, id DESC`.

Nilai `status` saat ini dijaga oleh validasi aplikasi dan konstanta model, belum oleh `CHECK` atau enum database. Menambah nilai baru harus disertai perubahan `UpdateCommentStatusRequest`, `RecipeComment`, dan UI moderasi.

### `saved_recipes`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `user_id` | bigint unsigned | FK `users`, cascade |
| `recipe_id` | bigint unsigned | FK `recipes`, cascade |
| `created_at` | timestamp | default waktu sekarang |

Unique `user_id, recipe_id` mencegah simpan ganda. Tidak ada `updated_at`.

## 6. Konten dan pesan

### `contact_messages`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `name` | varchar(80) | 2–80 karakter |
| `email` | varchar(255) | format email |
| `topic` | varchar(30) | default `lainnya`, indeks; lima nilai tetap |
| `subject` | varchar(120) | 4–120 karakter |
| `message` | varchar(2000) | 20–2.000 karakter |
| `read_at` | timestamp | nullable; `null` berarti belum dibaca |
| `created_at`, `updated_at` | timestamp | |

Topik yang valid: `pertanyaan-resep`, `saran-fitur`, `laporan-kesalahan`, `kerja-sama`, `lainnya`.

### `about_contents`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | tinyint unsigned | PK; hanya `1` |
| `title` | text | |
| `intro` | text | |
| `story` | json | array string |
| `values` | json | array `{ title, description }` |
| `created_at`, `updated_at` | timestamp | |

API membaca baris `id = 1`; bila belum ada, endpoint publik membalas `404` dan endpoint admin membuatnya lewat `updateOrCreate`.

### `team_members`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | bigint unsigned | PK |
| `name` | varchar(255) | 3–60 karakter |
| `role` | varchar(255) | 3–60 karakter |
| `bio` | text | maks 240 karakter |
| `avatar_path` | varchar(255) | nullable |
| `status` | varchar(20) | default `active` |
| `position` | smallint unsigned | default 0; urutan tampil |
| `created_at`, `updated_at` | timestamp | |

Indeks `status, position`.

## 7. Aturan lintas tabel

| Aturan | Dijaga oleh |
| --- | --- |
| Satu penilaian per pengguna per resep | unique index dan `updateOrCreate` |
| Penulis tidak menilai resep sendiri | `RatingController` membalas `403` |
| Hanya resep dan kategori aktif yang dapat dinilai atau dikomentari | query `activeRecipe` di controller |
| Rating hanya 1–5 | `StoreRatingRequest` |
| Komentar 3–1.000 karakter | `StoreCommentRequest` |
| Komentar baru langsung tampil | `CommentController::store` |
| Hanya penulis mengubah komentar | `ensureOwner` |
| Penulis atau admin dapat menghapus komentar | `CommentController::destroy` |
| Kategori dengan resep tidak dapat dihapus | pengecekan aplikasi + FK restrict |
| Penulis dengan resep tidak dapat dihapus | FK `recipes.author_id` restrict |
| Menghapus resep menghapus bahan, langkah, rating, komentar, dan simpanan | FK cascade |
| Menghapus pengguna menghapus rating, komentar, dan simpanannya | FK cascade |
| Email unik dan huruf kecil | validasi + unique index |
| Admin tidak dapat menonaktifkan akunnya sendiri | `ChangeUserStatusRequest::after` |

## 8. Pemetaan ke tipe frontend

| DTO API | Tipe frontend | Perbedaan |
| --- | --- | --- |
| `RecipeResource` | `Recipe` | ID string, `ingredients` dari grup, `steps` array string, `rating` satu desimal |
| `CategoryResource` | `Category` | `recipeCount` dihitung dari resep aktif |
| `AuthorResource` | `Author` | hanya `id`, `name`, `avatar`; tanpa email/role/status |
| `RecipeCommentResource` | `RecipeComment` | `author` memakai `AuthorResource`; `recipe` hanya saat dimuat admin |
| `UserResource` | `User` | `avatar_path` menjadi `avatar`; `created_at` menjadi `joinedAt` |
| `ContactMessageResource` | `ContactMessage` | `read_at` menjadi boolean `read` |
| `TeamMemberResource` | `TeamMember` | `position` menjadi `order` |
| `AboutContentResource` | `AboutContent` | `story` dan `values` selalu array |
| Metadata paginasi | `Paginated<T>` | `page`, `perPage`, `total`, `totalPages` |

`Recipe.viewerRating` hanya diisi pada endpoint detail bila pengguna login. Nilainya `null` untuk tamu atau pengguna yang belum menilai.

## 9. Data demo

`DemoSeeder` membuat data yang mencerminkan fixture frontend:

| Data | Jumlah |
| --- | --- |
| Pengguna | 4 |
| Kategori | 7 |
| Resep | 24 |
| Rating | 48 (dua penilai per resep dari akun aktif selain penulis) |
| Komentar | 8 (satu berstatus `hidden`) |
| Pesan kontak | 6 |
| Anggota tim | 3 |
| Konten tentang | 1 baris |

Seeder bersifat idempoten: baris dicari berdasarkan kunci alami (`email`, `slug`, atau kombinasi unik) lalu diperbarui. Menjalankan ulang tidak menggandakan data.

Rating demo dihitung dari tabel `ratings`, sehingga angka yang tampil di UI berasal dari data nyata, bukan angka statis. Karena jumlah penilai terbatas, agregatnya tidak sama dengan angka fiktif pada fixture lama.

## 10. Urutan migrasi

1. `0001_01_01_000000_create_users_table`
2. `0001_01_01_000001_create_cache_table`
3. `0001_01_01_000002_create_jobs_table`
4. `2026_11_29_105222_add_backend_fields_to_users_table`
5. `2026_11_29_105224_create_recipe_domain_tables`
6. `2026_11_29_105226_create_contact_content_tables`
7. `2026_12_03_000001_create_ratings_table`
8. `2026_12_03_000002_add_topic_to_contact_messages_table`
9. `2026_12_04_000001_create_recipe_comments_table`

Migrasi `2026_12_03_000002` menambahkan `topic` setelah tabel kontak dibuat. Saat menambah migrasi baru, jangan mengubah migrasi lama yang sudah dijalankan di lingkungan bersama.

## 11. Hal yang belum diputuskan

- Constraint database untuk `ratings.score` dan `recipe_comments.status`.
- Kebijakan retensi komentar atau rating pengguna nonaktif.
- Kebutuhan pencarian full-text saat jumlah resep bertambah.
- strategi arsip bila resep dihapus permanen.
