# Arsitektur Frontend — Resep Ibu

| Item | Nilai |
| --- | --- |
| Versi | 2.0 |
| Tanggal | 6 Desember 2026 |
| Stack | React 19 + TypeScript + Vite + Tailwind CSS + React Router + Lucide React |
| Testing | Vitest + React Testing Library + Playwright |
| Backend | Laravel 13 + MySQL, terhubung lewat adapter HTTP (default) |
| Data mock | Hanya untuk unit test dan E2E mode mock |

## 1. Prinsip

1. **Satu kontrak data.** Halaman hanya berbicara dengan repository, bukan `fetch` langsung atau fixture.
2. **Sumber data dapat ditukar.** Adapter mock dan HTTP mengimplementasikan antarmuka yang sama.
3. **URL adalah state.** Filter, pencarian, dan pagination dapat dibagikan dan di-bookmark.
4. **Sedikit dependency.** Tidak ada state manager, UI kit, atau form library.
5. **Aksesibel sejak awal.** Bukan perbaikan di akhir.
6. **Validasi server tetap menentukan.** Validasi klien hanya mempercepat umpan balik.

## 2. Stack

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| Build | Vite | Versi stabil saat scaffold, dicatat di `package.json` |
| UI | React + TypeScript strict | Satu versi React untuk seluruh aplikasi |
| Styling | Tailwind CSS | Token via `@theme`, tanpa CSS-in-JS |
| Routing | React Router | Data router, route lazy |
| Ikon | Lucide React | Ukuran 16/20/24 |
| Test unit | Vitest + RTL | `jsdom` |
| Test E2E | Playwright | Alur kritis dan integrasi backend |
| Format/lint | Prettier + oxlint | Konfigurasi tunggal; oxlint lebih cepat dari ESLint (lihat D-17) |
| Backend | Laravel 13 + MySQL | Diakses lewat adapter HTTP di `lib/api/http` |

Tidak dipakai: Redux/Zustand, React Query, Axios, Formik/RHF, komponen UI eksternal, CKEditor, jQuery.

## 3. Struktur folder

```text
frontend/
  public/
    media/
      brand/
      categories/
      recipes/
      avatars/
  src/
    app/
      router.tsx
      providers.tsx
      admin-route.tsx
      lazy-pages.ts
      error-boundary.tsx
    components/
      ui/          primitif tanpa domain
      layout/      header, footer, sidebar, shell
      recipe/      kartu, filter, rating, bahan, langkah
    features/
      auth/        login, registrasi, guard, AuthProvider
      account/     profil, keamanan, resep saya, tersimpan
      recipes/     daftar, detail, rating, komentar, simpan
      categories/  indeks dan detail kategori
      content/     tentang dan kontak
      contribute/  form bagikan resep
      home/        beranda
      admin/       dashboard dan moderasi
    lib/
      api/
        types.ts
        repositories.ts
        errors.ts
        http/
          client.ts
          repositories.ts
          upload.ts
        mock/
      cn.ts
      contact-topics.ts
      image-upload.ts
      recipe-sort.ts
    mocks/
    pages/
    styles/
    test/
  e2e/
```

Folder `features/*` mengikuti domain, bukan jenis file. Komponen yang dipakai lebih dari satu fitur naik ke `components/`. Kode domain yang hanya dipakai satu halaman tetap berada di fitur tersebut.

## 4. Routing

| Path | Komponen | Guard |
| --- | --- | --- |
| `/` | `HomePage` | — |
| `/resep` | `RecipeListPage` | — |
| `/resep/populer` | `PopularRecipesPage` | — |
| `/resep/:slug` | `RecipeDetailPage` | — |
| `/kategori` | `CategoriesIndexPage` | — |
| `/kategori/:slug` | `CategoryDetailPage` | — |
| `/tentang` | `AboutPage` | — |
| `/kontak` | `ContactPage` | — |
| `/masuk` | `LoginPage` | hanya tamu |
| `/daftar` | `RegisterPage` | hanya tamu |
| `/profil` | `ProfilePage` | login |
| `/profil/keamanan` | `PasswordPage` | login |
| `/profil/resep` | `MyRecipesPage` | login |
| `/profil/disimpan` | `SavedRecipesPage` | login |
| `/bagikan` | `ShareRecipePage` | login |
| `/admin` | `AdminDashboardPage` | admin |
| `/admin/resep` | `AdminRecipesPage` | admin |
| `/admin/kategori` | `AdminCategoriesPage` | admin |
| `/admin/pengguna` | `AdminUsersPage` | admin |
| `/admin/pesan` | `AdminMessagesPage` | admin |
| `/admin/komentar` | `AdminCommentsPage` | admin |
| `/admin/tentang` | `AdminAboutPage` | admin |
| `*` | `NotFoundPage` | — |

Route admin dan akun dimuat lewat `lazy-pages.ts`, sehingga bundel halaman berat tidak masuk ke kunjungan publik pertama. `ProtectedRoute` mengarahkan tamu ke `/masuk?returnTo=...`; `AdminRoute` menolak pengguna non-admin.

## 5. Tipe domain (`src/lib/api/types.ts`)

```ts
export type Role = "user" | "admin";
export type Status = "active" | "inactive";
export type RecipeStatus = Status | "draft";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  bio: string;
  avatar: string;
  status: Status;
  joinedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  status: Status;
  recipeCount: number;
}

/** DTO publik penulis; tanpa email, role, atau status akun. */
export interface Author {
  id: string;
  name: string;
  avatar: string;
}

export interface IngredientGroup {
  title?: string;
  items: string[];
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  story: string;
  categoryId: string;
  authorId: string;
  image: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: "mudah" | "sedang" | "sulit";
  ingredients: IngredientGroup[];
  steps: string[];
  status: RecipeStatus;
  popularity: number;
  rating: number;
  ratingCount: number;
  viewerRating?: number | null;
  publishedAt: string;
}

export type CommentStatus = "visible" | "hidden";

export interface RecipeComment {
  id: string;
  recipeId: string;
  authorId: string;
  author: Author;
  body: string;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  recipe?: { id: string; slug: string; title: string };
}

export type ContactTopic =
  | "pertanyaan-resep"
  | "saran-fitur"
  | "laporan-kesalahan"
  | "kerja-sama"
  | "lainnya";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: ContactTopic;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  status: Status;
  order: number;
}

export interface AboutContent {
  title: string;
  intro: string;
  story: string[];
  values: { title: string; description: string }[];
}

export interface Paginated<T> {
  items: T[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface AdminSummary {
  recipes: number;
  activeRecipes: number;
  draftRecipes: number;
  categories: number;
  users: number;
  activeUsers: number;
  messages: number;
  unreadMessages: number;
  teamMembers: number;
  savedRecipes: number;
}
```

## 6. Repository

```ts
export interface RecipeQuery {
  q?: string;
  category?: string;
  sort?: "terbaru" | "populer" | "az";
  page?: number;
  perPage?: number;
  status?: RecipeStatus;
}

export interface RecipeRepository {
  list(query: RecipeQuery): Promise<Paginated<Recipe>>;
  getBySlug(slug: string): Promise<Recipe | null>;
  listByAuthor(authorId: string): Promise<Recipe[]>;
  create(input: CreateRecipeInput, authorId: string): Promise<Recipe>;
  updateStatus(id: string, status: RecipeStatus): Promise<Recipe>;
  remove(id: string, options?: { scope: "admin" | "owned" }): Promise<void>;
  listSaved(userId: string): Promise<Recipe[]>;
  save(userId: string, recipeId: string): Promise<void>;
  unsave(userId: string, recipeId: string): Promise<void>;
  rate(slug: string, score: number): Promise<Recipe>;
  removeRating(slug: string): Promise<Recipe>;
}

export interface CommentRepository {
  list(recipeSlug: string, page?: number, perPage?: number): Promise<Paginated<RecipeComment>>;
  create(recipeSlug: string, body: string): Promise<RecipeComment>;
  update(id: string, body: string): Promise<RecipeComment>;
  remove(id: string): Promise<void>;
  listForAdmin(query?: CommentQuery): Promise<Paginated<RecipeComment>>;
  setStatus(id: string, status: CommentStatus): Promise<RecipeComment>;
}

export interface AuthRepository {
  login(email: string, password: string): Promise<User>;
  register(input: RegisterInput): Promise<User>;
  logout(): Promise<void>;
  getSession(): Promise<User | null>;
  updateProfile(input: UpdateProfileInput): Promise<User>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
}

export interface CategoryRepository { /* list, getBySlug, create, update, remove */ }
export interface UserRepository { /* list, getById, updateProfile, updateStatus */ }
export interface ContactRepository { /* create, list, markRead, remove */ }
export interface ContentRepository { /* getAbout, updateAbout, listTeam, saveTeam, removeTeam */ }
export interface AdminRepository { /* getSummary */ }
export interface DemoRepository { /* reset, isPersistent */ }

export interface Repositories {
  recipes: RecipeRepository;
  categories: CategoryRepository;
  users: UserRepository;
  contact: ContactRepository;
  content: ContentRepository;
  admin: AdminRepository;
  auth: AuthRepository;
  demo: DemoRepository;
  comments: CommentRepository;
}
```

Aturan:

- Komponen tidak mengimpor `src/mocks/*` secara langsung.
- Hook fitur memanggil `repositories`, bukan `fetch`.
- Repository mengembalikan tipe domain, bukan bentuk response mentah.
- Metode yang tidak membutuhkan `userId` tetap menerimanya pada beberapa signature lama agar adapter mock dan HTTP kompatibel; adapter HTTP mengabaikannya karena server memakai sesi.

## 7. Adapter mock

- Data awal: `src/mocks/*` (24 resep, 7 kategori, 4 pengguna, 8 komentar, 6 pesan, 3 tim).
- Salinan kerja disimpan di `localStorage` dengan namespace `resep-ibu:v1:`.
- Kunci: `session`, `recipes`, `categories`, `users`, `messages`, `content`, `comments`, `saved`, `credentials`.
- Latensi simulasi 150–300 ms; dapat dimatikan lewat `VITE_MOCK_LATENCY=0` untuk test.
- Operasi tulis memperbarui store dan mengembalikan objek terbaru.
- ID baru memakai `crypto.randomUUID()`; slug dibuat unik dengan sufiks angka.
- `createMockRepositories(store)` merakit seluruh adapter; `repositories` adalah instance tunggal aplikasi.
- Reset demo tersedia di halaman login dan lewat `demo.reset()`.
- Jika `localStorage` tidak tersedia, dipakai fallback in-memory.

Adapter mock tidak dipakai saat aplikasi berjalan normal. Fungsinya menjaga unit test dan E2E mode mock tetap deterministik.

## 8. Autentikasi

`AuthProvider` membaca sesi dari backend dan menyediakan `user`, `status`, `login`, `register`, `logout`, serta pembaruan profil.

- `getSession` memanggil `GET /auth/me`. Hanya `401` yang dipetakan ke `null`; error jaringan atau server dilempar agar sesi tidak terhapus diam-diam.
- Login dan registrasi memakai cookie sesi Sanctum. Pesan gagal tidak membedakan email tidak dikenal, kata sandi salah, dan akun non-aktif.
- `ProtectedRoute` menerima `requireRole?: Role`; tamu diarahkan ke `/masuk?returnTo=...`, role yang tidak cocok diarahkan ke beranda.
- `returnTo` dibangun oleh `buildLoginPath` dan dibaca lewat `sanitizeReturnTo`/`getReturnTo`, yang menolak URL eksternal, protocol-relative, backslash, karakter kontrol, serta halaman auth.
- Logout memanggil backend, lalu membersihkan state pengguna dan mengarahkan ke `/masuk`.
- Akun nonaktif diputus oleh middleware backend; frontend menerima `401` dan kembali ke keadaan tamu.

## 9. State

| Jenis state | Tempat |
| --- | --- |
| Filter, search, pagination | URL search params |
| Sesi pengguna | `AuthProvider` (Context) |
| Toast | `ToastProvider` (Context) |
| Resep tersimpan | `SavedRecipesProvider` (Context, satu permintaan per sesi) |
| Dialog/form lokal | `useState` komponen |
| Data server | hook per fitur atau state halaman |

Tidak ada global store. Setelah mutasi, halaman memperbarui state lokal atau memuat ulang data yang terdampak.

## 10. Validasi

- Validator berupa fungsi murni di dalam fitur: `auth-validation.ts`, `profile-validation.ts`, `share-recipe-validation.ts`, dan `contact-validation.ts`.
- Fungsi mengembalikan `Record<string, string>` berisi pesan error dan dapat diuji tanpa React.
- Aturan klien mencerminkan FormRequest backend untuk field yang sama.
- Validasi klien bukan pengganti validasi server; error `422` tetap dipetakan ke field form.

## 11. Error handling

- `RouteErrorBoundary` menangkap error render.
- Repository melempar `ApiError` dengan `code`, `message`, dan `fields`.
- Form memetakan `fields` ke error inline.
- Daftar menampilkan `ErrorState` dengan retry.
- Tidak ada `console.error` di production kecuali logging terpusat.

## 12. Styling

- Tailwind dengan token di `src/styles/theme.css`.
- Helper `cn()` = `clsx` + `tailwind-merge`.
- Tidak ada hex langsung di komponen.
- Kelas responsif mobile-first.
- Animasi menghormati `prefers-reduced-motion`.

## 13. Aset

- Sumber: `legacy/`; turunan WebP di `frontend/public/media`.
- Pipeline: `python frontend/scripts/optimize-assets.py` (idempoten; tidak mengubah `legacy/`).
- Ukuran: kategori 400×400 (≤ 40 KB), resep 1200×900 (≤ 120 KB), hero ≤ 250 KB, avatar 256×256.
- Nama file deskriptif berbasis slug, bukan hash.
- Alt text tercatat di `docs/audit/asset-inventory.md`.
- `ImageWithFallback` menangani gambar gagal.
- Tidak ada hotlink ke domain eksternal.

## 14. Performa

- Route lazy untuk admin dan halaman berat.
- `<img loading="lazy">` kecuali hero.
- Ukuran gambar sesuai target di design system.
- Bundle awal < 250 KB gzip.
- Tidak memuat font weight yang tidak dipakai.
- Hindari dependency baru tanpa pengukuran.

## 15. Testing

| Level | Cakupan | Alat |
| --- | --- | --- |
| Unit | validator, formatter, filter/sort, repository mock | Vitest |
| Komponen | primitif UI, kartu resep, pagination, rating, komentar | RTL |
| Integrasi | halaman dengan mock repository | RTL + MemoryRouter |
| E2E | cari → detail, kategori → detail, login → profil, bagikan, rating, komentar, admin moderasi, kontak | Playwright |
| Integrasi nyata | frontend ↔ API Laravel dengan database ter-seed | Playwright + MySQL |
| A11y | axe pada halaman utama + keyboard manual | `@axe-core/playwright` |
| Visual | screenshot 390/768/1024/1440 | Playwright |

Unit test dan E2E default memakai mock agar deterministik. E2E integrasi dijalankan terpisah dengan `VITE_USE_MOCK=false` dan backend aktif.

Quality gate: `npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build`.

## 16. Integrasi backend

Kontrak lengkap ada di [referensi API](api-reference.md). Ringkasan yang dipakai frontend:

| Aksi | Endpoint |
| --- | --- |
| Daftar resep | `GET /api/v1/recipes?q=&category=&sort=&page=` |
| Detail resep | `GET /api/v1/recipes/{slug}` |
| Kategori | `GET /api/v1/categories` |
| Login | `POST /api/v1/auth/login` |
| Registrasi | `POST /api/v1/auth/register` |
| Logout | `POST /api/v1/auth/logout` |
| Sesi | `GET /api/v1/auth/me` |
| Profil | `PATCH /api/v1/profile` |
| Password | `PATCH /api/v1/profile/password` |
| Buat resep | `POST /api/v1/recipes` |
| Resep saya | `GET /api/v1/me/recipes` |
| Simpan | `POST/DELETE /api/v1/me/saved/{recipe}` |
| Rating | `POST/DELETE /api/v1/recipes/{slug}/ratings` |
| Komentar | `GET/POST /api/v1/recipes/{slug}/comments`, `PATCH/DELETE /api/v1/comments/{id}` |
| Moderasi komentar | `GET/PATCH/DELETE /api/v1/admin/comments` |
| Kontak | `POST /api/v1/contact` |
| Admin | `/api/v1/admin/*` |

Bentuk sukses:

```json
{ "data": {}, "meta": { "page": 1, "perPage": 12, "total": 24, "totalPages": 2 } }
```

Bentuk error:

```json
{ "message": "Data tidak valid", "errors": { "email": ["Email sudah dipakai."] } }
```

- Autentikasi: Sanctum cookie-based SPA.
- Adapter HTTP memetakan response ke tipe domain; halaman tidak berubah.
- Upload foto memakai multipart; data URL hasil kompresi diubah menjadi `Blob` sebelum dikirim.
- Aplikasi memakai adapter HTTP secara default; `VITE_USE_MOCK=true` hanya untuk unit test atau E2E mode mock. Endpoint diatur lewat `VITE_API_BASE_URL` dan `VITE_CSRF_URL`.
- Alur rating: klik bintang → `POST /recipes/{slug}/ratings` → response `RecipeResource` menggantikan state resep di halaman. Hapus rating memakai endpoint `DELETE` dan mengembalikan resep terbaru.
- Alur komentar: daftar dimuat 5 per halaman; pengguna aktif dapat menulis, mengubah, dan menghapus komentarnya. Admin memakai halaman moderasi terpisah.

### 16.1 Adapter HTTP (`src/lib/api/http/`)

- `client.ts` menangani URL, cookie CSRF, timeout 20 detik, envelope `{data, meta}`, dan pemetaan status ke `ApiError`.
- Pemetaan status: `422`/`400` → `VALIDATION` (+ `fields`), `401` → `UNAUTHORIZED`, `403` → `FORBIDDEN`, `404` → `NOT_FOUND`, `405` → `NOT_AVAILABLE`, `409` → `CONFLICT`, `419` → `CSRF` (sekali refresh cookie lalu ulangi), `429` → `RATE_LIMIT` (+ `retryAfter`), `500`/`502` → `SERVER`, `503`/`504` → `UNAVAILABLE`, gagal jaringan → `NETWORK`, timeout → `TIMEOUT`.
- Metode yang mengembalikan array (kategori, pengguna, pesan, tim, resep milik, simpanan) mengambil semua halaman sampai `meta.totalPages` lalu menggabungkannya.
- Hanya `getSession` yang mengubah `401` menjadi `null`; error server/network tetap dilempar agar sesi tidak terhapus diam-diam.
- Detail yang tidak ditemukan (`getBySlug`, `getById`) mengembalikan `null`.
- Repository admin memakai `scope: 'admin'` / `'owned'` agar path endpoint tidak ditebak dari UI.
- Pengujian unit: `src/lib/api/__tests__/http-adapter.test.ts`; uji integrasi nyata: `e2e/backend-integration.spec.ts`.

## 17. Keputusan arsitektur (ADR)

| ID | Keputusan | Ringkasan | Catatan |
| --- | --- | --- | --- |
| ADR-01 | Tanpa state manager | URL + Context cukup untuk skala ini | Perlu disiplin invalidasi |
| ADR-02 | Repository + adapter | UI tidak bergantung pada sumber data | Lihat [ADR-0001](decisions/0001-repository-mock-http.md) |
| ADR-03 | Mock di `localStorage` | Test dan demo deterministik | Hanya untuk test/E2E, bukan runtime |
| ADR-04 | Bahan/langkah array | Aksesibel dan mudah dimigrasikan | Tidak mendukung HTML kaya |
| ADR-05 | Tanpa form library | Form masih sederhana; dependency minimal | Validasi ditulis sendiri |
| ADR-06 | Commit per issue ke `main` | Sesuai keputusan pemilik | Perlu quality gate disiplin |
| ADR-07 | Tailwind token | Konsistensi visual | Hindari nilai acak |
| ADR-08 | Sanctum cookie + CSRF | Sesi first-party yang dapat dicabut | Lihat [ADR-0002](decisions/0002-sanctum-cookie-csrf.md) |
| ADR-09 | Rating/komentar di tabel terpisah | Agregat dihitung saat query | Lihat [ADR-0003](decisions/0003-rating-comment-contract.md) |

## 18. Risiko teknis

| Risiko | Mitigasi |
| --- | --- |
| Kontrak frontend dan backend menyimpang | Referensi API tunggal + E2E integrasi |
| Mock dan server berperilaku berbeda | E2E integrasi dijalankan sebelum rilis |
| Endpoint tulis belum dibatasi | Catat sebagai issue; tambahkan throttle sebelum trafik nyata |
| Data demo tertimpa | `migrate:fresh --seed` hanya untuk database lokal |
| Session/cookie salah konfigurasi | Cek `SANCTUM_STATEFUL_DOMAINS`, `CORS_ALLOWED_ORIGINS`, `SESSION_DOMAIN` |
| Aset berat | Optimasi WebP dan audit ukuran |
| Scope admin besar | Implementasi per issue, tanpa fitur tambahan |
