# Inventaris Komponen — Resep Ibu Phase 1

Aturan: satu komponen = satu implementasi. Variasi memakai props, bukan file duplikat. Semua komponen memakai token dari `docs/design/design-system.md`.

## 1. Primitif (`src/components/ui`)

| Komponen                  | Tujuan                   | Varian / Props penting                                                                               | State                                   | Dipakai di                       | Issue        |
| ------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------- | ------------ |
| `Button`                  | Aksi utama               | `variant: primary\|secondary\|ghost\|danger`, `size: sm\|md\|lg`, `loading`, `disabled`, `fullWidth` | hover, focus, active, loading, disabled | seluruh aplikasi                 | M1-03        |
| `IconButton`              | Aksi ikon                | `label` wajib, `icon`, `variant`, `size`                                                             | sama seperti Button                     | tabel, header, dialog            | M1-03        |
| `LinkButton`              | Navigasi bergaya tombol  | `to`, `variant`, `size`                                                                              | hover, focus                            | hero, empty state                | M1-03        |
| `Input`                   | Input teks               | `type`, `invalid`, `size`                                                                            | focus, invalid, disabled                | form                             | M1-03        |
| `Textarea`                | Teks panjang             | `rows`, `invalid`, `maxLength`                                                                       | focus, invalid                          | kontak, bagikan, admin           | M1-03        |
| `Select`                  | Pilihan tunggal          | `options`, `placeholder`, `invalid`                                                                  | focus, invalid                          | filter, form                     | M1-03        |
| `Checkbox`                | Persetujuan              | `label`, `description`, `invalid`                                                                    | checked, focus                          | auth, kontak                     | M1-03        |
| `FileInput`               | Pilih foto               | `accept`, `maxSize`, `onFile`                                                                        | drag-over, invalid                      | bagikan                          | M1-03        |
| `FormField`               | Label + kontrol + pesan  | `label`, `htmlFor`, `error`, `hint`, `required`                                                      | error                                   | semua form                       | M1-03        |
| `SearchField`             | Input pencarian          | `value`, `onSubmit`, `placeholder`, `variant: default\|header\|hero`                                 | focus, filled                           | header, `/resep`, beranda, admin | M1-03, M6-03 |
| `Badge`                   | Label status/kategori    | `tone: neutral\|accent\|success\|danger`, `size`                                                     | —                                       | kartu, tabel                     | M1-03        |
| `FilterChip`              | Filter kategori          | `selected`, `onToggle`                                                                               | selected, focus                         | `/resep`                         | M1-03        |
| `Avatar`                  | Foto pengguna            | `src`, `name`, `size`, `fallback`                                                                    | error fallback                          | header, profil, admin            | M1-03        |
| `Alert`                   | Pesan inline             | `tone: info\|success\|warning\|danger`, `title`, `children`                                          | —                                       | form, error lokal                | M1-03        |
| `Toast` / `ToastProvider` | Notifikasi singkat       | `tone`, `duration`, `action`                                                                         | enter/exit                              | global                           | M1-03        |
| `Skeleton`                | Placeholder loading      | `width`, `height`, `rounded`                                                                         | pulse                                   | daftar, detail                   | M1-03        |
| `Spinner`                 | Indikator proses         | `size`, `label`                                                                                      | spin                                    | tombol, halaman                  | M1-03        |
| `EmptyState`              | Kondisi kosong           | `icon`, `title`, `description`, `action`                                                             | —                                       | semua daftar                     | M1-03        |
| `ErrorState`              | Error lokal dengan retry | `title`, `description`, `onRetry`, `retryLabel`                                                      | —                                       | daftar, panel                    | M2-01        |
| `Dialog`                  | Panel modal              | `open`, `onClose`, `title`, `size`                                                                   | open, focus trap                        | konfirmasi, form admin           | M1-03        |
| `ConfirmDialog`           | Konfirmasi destruktif    | `title`, `description`, `confirmLabel`, `tone`                                                       | pending                                 | hapus, ubah status               | M1-03        |
| `Pagination`              | Navigasi halaman         | `page`, `totalPages`, `onChange`                                                                     | disabled prev/next                      | `/resep`, kategori               | M1-03        |
| `Breadcrumbs`             | Jejak navigasi           | `items: { label, to? }[]`                                                                            | —                                       | detail, kategori                 | M1-03        |
| `PageHeader`              | Judul + deskripsi + aksi | `title`, `description`, `actions`                                                                    | —                                       | halaman publik                   | M1-03        |
| `SectionHeader`           | Judul section + tautan   | `title`, `action`                                                                                    | —                                       | beranda                          | M1-03        |
| `Card`                    | Wadah dasar              | `as`, `padding`, `interactive`                                                                       | hover                                   | seluruh aplikasi                 | M1-03        |

## 2. Layout (`src/components/layout`)

| Komponen        | Tujuan                     | Catatan                                     | Issue        |
| --------------- | -------------------------- | ------------------------------------------- | ------------ |
| `Container`     | Lebar dan gutter konsisten | maks 1280 px                                | M1-05, M6-03 |
| `BrandLogo`     | Wordmark tunggal           | `logo.png`, varian `onDark`                 | M6-03        |
| `SiteHeader`    | Header publik              | 80 px, logo, nav pill, search, akun         | M1-05        |
| `DesktopNav`    | Navigasi ≥1024             | tautan aktif berbentuk pill                 | M1-05        |
| `MobileNav`     | Drawer <1024               | focus trap, Esc, scroll lock                | M1-05        |
| `UserMenu`      | Menu akun                  | profil, resep saya, admin jika role, logout | M1-05        |
| `SiteFooter`    | Footer publik              | logo, empat kolom tautan, copyright         | M1-05, M6-03 |
| `AuthLayout`    | Layout login/registrasi    | panel foto + scrim, banner foto mobile      | M1-05, M6-03 |
| `AccountLayout` | Sidebar akun               | 4 tautan berbentuk pill                     | M1-05, M6-03 |
| `AdminShell`    | Kerangka admin             | sidebar + header + main                     | M1-05        |
| `AdminSidebar`  | Navigasi admin             | brand logo, nav pill, drawer di mobile      | M1-05, M6-03 |
| `SkipLink`      | Aksesibilitas              | target `#main`                              | M1-05        |
| `ScrollToTop`   | Reset scroll               | hormati `prefers-reduced-motion`            | M1-05        |

## 3. Domain resep (`src/components/recipe`)

| Komponen            | Tujuan                                                         | Props                                                                      | Issue        |
| ------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------ |
| `RecipeCard`        | Kartu resep                                                    | `recipe`, `category`, `variant: default\|compact`, `showSave`              | M2-01, M6-01 |
| `RecipeRating`      | Rating agregat (bintang + jumlah)                              | `rating`, `ratingCount`, `showCount`                                       | M6-01        |
| `RecipeRatingInput` | Input rating 1–5 untuk pengguna aktif; tamu diarahkan masuk    | `recipe`, `onUpdate`                                                       | #48          |
| `RecipeComments`    | Daftar komentar publik, pagination, tulis/edit/hapus           | `slug`                                                                     | #48          |
| `RecipeGrid`        | Grid responsif                                                 | `recipes`, `categories`, `loading`, `skeletonCount`, `variant`, `showSave` | M2-01        |
| `RecipeFilters`     | Toolbar search, kategori, urutan, reset, dan chip filter cepat | `q`, `category`, `sort`, `categories`, callback                            | M2-01, M6-01 |
| `IngredientList`    | Bahan terkelompok, list semantik                               | `groups: IngredientGroup[]`                                                | M2-03        |
| `StepList`          | Langkah bernomor, `<ol>`                                       | `steps: string[]`                                                          | M2-03        |
| `SaveRecipeButton`  | Simpan/lepas dengan `aria-pressed`                             | `saved`, `busy`, `disabled`, `onToggle`                                    | M2-03        |
| `ShareRecipeButton` | Salin tautan dengan fallback                                   | `onCopy`                                                                   | M2-03        |
| `CategoryTile`      | Tile kategori                                                  | `category`                                                                 | M2-02        |
| `CategoryHero`      | Header kategori                                                | `category`                                                                 | M2-04        |

Catatan M6-01: `RecipeCard` memakai `SavedRecipesProvider` global untuk status simpan
(satu permintaan per sesi), menampilkan rating agregat lewat `RecipeRating`, dan memakai
tombol simpan berbentuk ikon bookmark di atas foto. Badge kategori bersifat label,
bukan tautan, agar tidak menduplikasi navigasi di dalam daftar.

Catatan M6-03: `RecipeCard` memakai radius 16 px, bayangan hangat, dan animasi hover
halus. `CategoryTile` menampilkan ikon bulat per kategori dan nama sebagai `h3` di
dalam tautan. Hero beranda, kategori, dan detail resep memakai radius 24–36 px.

### Beranda (`src/features/home`)

| Komponen   | Tujuan                              | Props                                                          | Issue |
| ---------- | ----------------------------------- | -------------------------------------------------------------- | ----- |
| `HomeHero` | Hero foto-led, pencarian, statistik | `featured`, `featuredCategory`, `recipeTotal`, `categoryTotal` | M2-02 |

### Konten publik (`src/features/content`)

| Modul             | Tujuan                                                           | Issue        |
| ----------------- | ---------------------------------------------------------------- | ------------ |
| `AboutPage`       | Hero foto, statistik dari data demo, cerita, nilai, tim, dan CTA | M2-05, M6-01 |
| `ContactPage`     | Hero pengantar, form demo dua kolom, panel FAQ `details/summary` | M2-05, M6-01 |
| `validateContact` | Aturan validasi nama, email, subjek, pesan, persetujuan          | M2-05        |

## 4. Autentikasi dan akun

### Autentikasi (`src/features/auth`)

| Modul                               | Tujuan                                            | Issue |
| ----------------------------------- | ------------------------------------------------- | ----- |
| `LoginPage`                         | Form masuk, akun demo, dan returnTo aman          | M3-01 |
| `RegisterPage`                      | Form daftar dengan validasi dan konfirmasi        | M3-01 |
| `PasswordField`                     | Input kata sandi dengan tombol tampil/sembunyikan | M3-01 |
| `DemoAccounts`                      | Kotak akun demo dengan isi otomatis               | M3-01 |
| `validateLogin`, `validateRegister` | Aturan validasi form autentikasi                  | M3-01 |

### Akun (`src/features/account`)

| Modul              | Tujuan                                                                                         | Issue        |
| ------------------ | ---------------------------------------------------------------------------------------------- | ------------ |
| `ProfilePage`      | Form nama, email, bio, avatar preset/unggahan demo dengan validasi serta toast                 | M3-02        |
| `PasswordPage`     | Form ubah kata sandi dengan validasi dan penolakan kata sandi lama                             | M3-02        |
| `validateProfile`  | Aturan nama, email, bio 300 karakter, serta avatar preset atau file gambar                    | M3-02        |
| `validatePassword` | Aturan kata sandi saat ini, baru, dan konfirmasi                                               | M3-02        |
| `AVATAR_PRESETS`   | Empat avatar bawaan tanpa unggah berkas                                                        | M3-02        |
| `MyRecipesPage`    | Daftar resep milik user dengan badge status, hapus berkonfirmasi, empty state, dan CTA bagikan | M3-03, M3-04 |
| `SavedRecipesPage` | Daftar resep tersimpan dengan aksi lepas simpan dan empty state                                | M3-04        |
| `AccountLayout`    | Sidebar empat tautan akun (sudah ada sejak M1)                                                 | M1-04        |

## 5. Kontribusi (`src/features/contribute`)

| Modul                | Tujuan                                                                        | Issue |
| -------------------- | ----------------------------------------------------------------------------- | ----- |
| `ShareRecipePage`    | Form `/bagikan` dengan informasi dasar, detail, bahan, langkah, cerita, foto  | M3-03 |
| `IngredientRepeater` | Tambah/hapus baris bahan dengan label berurutan                               | M3-03 |
| `StepRepeater`       | Tambah/hapus langkah bernomor                                                 | M3-03 |
| `ImagePreview`       | Pratinjau foto lokal, validasi JPG/PNG maksimal 5 MB, tanpa unggah            | M3-03 |
| `validateRecipe`     | Aturan judul, ringkasan, cerita, waktu, porsi, minimal 3 bahan, dan 2 langkah | M3-03 |

## 6. Admin (`src/features/admin`)

### Komponen

| Komponen             | Tujuan                                                          | Issue        |
| -------------------- | --------------------------------------------------------------- | ------------ |
| `StatCard`           | Angka ringkasan dengan ikon dan keterangan dari store           | M4-01        |
| `DataTable`          | Tabel responsif yang berubah menjadi kartu di layar kecil       | M4-01, M6-02 |
| `TableToolbar`       | Pencarian, filter status, dan jumlah hasil                      | M4-01, M6-02 |
| `RowActions`         | Grup aksi baris yang rata kanan dan membungkus di layar sempit  | M4-01        |
| `StatusToggle`       | Tidak dipakai; status diubah lewat dialog konfirmasi            | —            |
| `UserDetailDrawer`   | Detail pengguna (dialihkan ke dialog detail pada M4-01)         | M4-01        |
| `CategoryFormDialog` | Tambah/edit kategori dengan validasi dan konflik nama           | M4-02        |
| `MessageList`        | Daftar pesan dengan penanda belum dibaca dan filter status baca | M4-03        |
| `MessageDetail`      | Isi pesan, tandai dibaca/belum, dan hapus berkonfirmasi         | M4-03, M6-02 |
| `AboutForm`          | Edit judul, ringkasan, cerita, dan nilai dengan validasi        | M4-03        |
| `TeamEditor`         | Tambah, ubah, hapus, dan atur urutan anggota tim                | M4-03        |

Catatan M6-02: panel admin (`TableToolbar`, `DataTable` desktop, `MessageDetail`,
dan daftar dashboard) memakai radius panel yang sama dengan toolbar publik.
Perilaku, data, dan route admin tidak berubah.

Catatan M6-03: `StatCard`, `DataTable`, dan kartu mobile admin memakai radius 16 px,
`MessageList` 16 px, serta item navigasi admin berbentuk pill. `MessageDetail` dan
`MessageList` menampilkan topik pesan kontak.

### Halaman

| Modul                 | Tujuan                                                                        | Issue |
| --------------------- | ----------------------------------------------------------------------------- | ----- |
| `AdminDashboardPage`  | Empat statistik, lima pesan terbaru, lima resep terbaru, dan aktivitas simpan | M4-01 |
| `AdminUsersPage`      | Cari/filter pengguna, ubah status dengan konfirmasi, dan dialog detail aman   | M4-01 |
| `AdminRecipesPage`    | Cari/filter resep, ubah status berkonfirmasi, hapus, dan tautan ke publik     | M4-02 |
| `AdminCategoriesPage` | CRUD kategori dengan aturan hapus dan perubahan status berkonfirmasi          | M4-02 |
| `AdminMessagesPage`   | Inbox master-detail dengan status baca dan hapus berkonfirmasi                | M4-03 |
| `AdminCommentsPage`   | Moderasi komentar: cari, filter status, sembunyikan, dan hapus                | #48   |
| `AdminAboutPage`      | Editor konten tentang dan tim yang tersinkron ke /tentang                     | M4-03 |

## 7. Umpan balik dan status

| Komponen             | Tujuan                  | Issue |
| -------------------- | ----------------------- | ----- |
| `PageSkeleton`       | Skeleton layout halaman | M1-03 |
| `ErrorState`         | Error dengan retry      | M1-03 |
| `NotFoundPage`       | Halaman 404             | M1-05 |
| `RouteErrorBoundary` | Penangkap error route   | M1-05 |
| `ProtectedRoute`     | Guard login/role        | M1-06 |
| `DemoBadge`          | Penanda data demo       | M1-05 |

## 8. Pengujian dan CI

| Berkas                              | Tujuan                                                                                     | Issue |
| ----------------------------------- | ------------------------------------------------------------------------------------------ | ----- |
| `src/test/setup.ts`                 | Setup RTL, `jest-dom`, dan cleanup antar test                                              | M1-01 |
| `src/**/__tests__/*.test.ts(x)`     | Berkas unit, component, dan integration test Vitest                                         | M5-01 |
| `playwright.config.ts`              | E2E Chromium dengan dev server port 4173, `retries: 0`, dan trace saat gagal               | M5-01 |
| `e2e/critical-flows.spec.ts`        | Enam alur kritis: cari-detail, kategori-detail, login-profil, bagikan, admin hapus, kontak | M5-01 |
| `e2e/accessibility.spec.ts`         | Audit axe WCAG 2.1 A/AA pada beranda, daftar, detail, login, dan admin                     | M5-02 |
| `e2e/keyboard.spec.ts`              | Skip link, pencarian, login, focus trap dialog, Escape, dan reduced motion                 | M5-02 |
| `e2e/responsive.spec.ts`            | 19 halaman pada 390/768/1024/1440 px, cek overflow dan screenshot empat lebar              | M5-02 |
| `e2e/backend-integration.spec.ts`   | Integrasi nyata frontend ↔ Laravel; di-skip kecuali `VITE_USE_MOCK=false`                  | #49   |
| `e2e/support.ts`                    | Akun demo dan helper login bersama untuk seluruh spec E2E                                  | M5-01 |
| `.github/workflows/frontend-ci.yml` | Quality gate push/PR: typecheck, lint, format, test, build, lalu E2E Chromium              | M5-01 |

## 9. Aturan implementasi

1. Jangan membuat komponen baru bila varian props cukup.
2. Semua teks UI berbahasa Indonesia, tetapi nama props dan tipe berbahasa Inggris.
3. Semua komponen menerima `className` dan menggabungkannya lewat `cn()`.
4. Komponen tidak boleh mengimpor repository atau fixture; data diberikan lewat props atau hook fitur.
5. Setiap komponen interaktif wajib memiliki state fokus dan dapat dioperasikan keyboard.
6. Tidak ada komponen yang hanya ada untuk satu halaman tanpa alasan jelas.
