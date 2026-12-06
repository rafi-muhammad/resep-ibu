# Konvensi Pengembangan

Dokumen ini merangkum aturan yang sudah dipakai di repositori. Tujuannya agar perubahan baru mengikuti pola yang ada, bukan menambah lapisan atau dependency baru tanpa alasan.

Terakhir diperbarui: 6 Desember 2026.

## 1. Struktur repositori

```text
resep-ibu/
  frontend/    Aplikasi React
  backend/     API Laravel
  docs/        Produk, arsitektur, desain, audit, operasional
  legacy/      Arsip situs PHP asli; jangan diubah
```

`legacy/` adalah bukti historis dan sumber audit. Jangan menjalankan, memperbaiki, atau menghapus isinya tanpa keputusan eksplisit.

## 2. Prinsip umum

1. Satu issue untuk satu unit pekerjaan.
2. Jangan menambah dependency tanpa alasan yang dicatat.
3. Jangan membuat komponen duplikat; gunakan props atau varian.
4. Teks UI berbahasa Indonesia; nama variabel, tipe, dan method berbahasa Inggris.
5. Validasi klien membantu pengalaman, tetapi server tetap sumber kebenaran.
6. Setiap daftar dan form memiliki state loading, kosong, dan error.
7. Fokus keyboard harus terlihat; animasi menghormati `prefers-reduced-motion`.

## 3. Frontend

### 3.1 Lapisan

| Lapisan | Boleh berisi | Tidak boleh |
| --- | --- | --- |
| `features/*` | Halaman, hook, form, logika fitur | Memanggil `fetch` langsung atau mengimpor fixture |
| `components/ui` | Primitif tanpa domain | Mengimpor repository |
| `components/recipe` | Komponen domain yang dapat dipakai ulang | Logika halaman |
| `lib/api` | Tipe, kontrak repository, adapter mock/HTTP | JSX |
| `lib` lain | Helper murni: `cn`, format, validasi | State global |

Aturan akses data:

- Komponen memanggil hook fitur atau `repositories` yang diimpor dari `@/lib/api`.
- Jangan mengimpor `src/mocks/*` dari komponen.
- Adapter HTTP dan mock harus mengembalikan tipe domain yang sama.

### 3.2 Penamaan dan komponen

- File komponen: `kebab-case.tsx`; ekspor: `PascalCase`.
- Hook: `use-*.ts`, fungsi `use*`.
- Props dan tipe: bahasa Inggris; teks di dalamnya bahasa Indonesia.
- Semua komponen menerima `className` dan menggabungkannya dengan `cn()`.
- Warna, radius, dan bayangan memakai token Tailwind di `src/styles/theme.css`; jangan menulis hex langsung.
- Gunakan elemen semantik: `button` untuk aksi, `a`/`Link` untuk navigasi, `fieldset`/`legend` untuk grup input.

### 3.3 State dan URL

- Filter, pencarian, kategori, dan pagination disimpan di query string.
- Sesi pengguna dan toast memakai Context.
- State form dan dialog memakai `useState` lokal.
- Tidak ada state manager global.
- Setelah mutasi, perbarui data lokal atau panggil ulang sumbernya; jangan menyimpan salinan ganda tanpa alasan.

### 3.4 Error dan loading

- `ApiError` membawa `code`, `message`, `fields`, dan `retryAfter`.
- Form memetakan `fields` ke pesan inline.
- Daftar menampilkan `ErrorState` dengan tombol coba lagi.
- Jangan menelan error server menjadi sesi kosong; hanya `401` pada `getSession` yang dipetakan ke `null`.
- Jangan memakai `console.log` untuk debugging yang tertinggal di kode.

### 3.5 Aksesibilitas dan responsif

- Semua halaman diuji pada 390, 768, 1024, dan 1440 px.
- Label form eksplisit dan terhubung ke input.
- Tombol ikon memiliki `aria-label`.
- Dialog memerangkap fokus dan dapat ditutup dengan `Escape`.
- Kontras teks memenuhi WCAG AA. Terracotta tidak dipakai untuk teks kecil di atas cream.

## 4. Backend

### 4.1 Alur controller

Controller sebaiknya tipis:

1. Terima FormRequest.
2. Panggil Action bila operasi melibatkan banyak tabel atau file.
3. Kembalikan `ApiResponse` dengan Resource.

Jangan menaruh validasi di controller. Jangan mengembalikan model Eloquent langsung.

### 4.2 Penempatan kode

| Kebutuhan | Lokasi |
| --- | --- |
| Aturan input | `app/Http/Requests` |
| Operasi multi-tabel atau file | `app/Actions` |
| Bentuk response | `app/Http/Resources` |
| Query yang dipakai ulang | Scope di model |
| Konstanta domain | `app/Enums` atau konstanta model |
| Helper lintas fitur | `app/Support` |
| Middleware otorisasi | `app/Http/Middleware` |

### 4.3 Model dan database

- Nama tabel jamak, kolom `snake_case`.
- Primary key bigint unsigned; foreign key memakai `constrained()`.
- Tentukan perilaku hapus secara eksplisit: `cascadeOnDelete()` atau `restrictOnDelete()`.
- Tambahkan indeks untuk kolom yang dipakai filter dan urutan.
- Jangan mengubah migrasi yang sudah berjalan di lingkungan bersama; buat migrasi baru.
- Cast tanggal dan boolean di model, bukan di resource.
- Seeder harus idempoten.

### 4.4 Response dan error

- Sukses memakai `ApiResponse::success($data, $meta, $status)`.
- Error memakai `ApiResponse::error($message, $errors, $status)`.
- Jangan membocorkan detail internal pada `500`.
- Gunakan status yang sudah dipakai: `401`, `403`, `404`, `409`, `422`, `429`.
- Pesan error yang tampil ke pengguna berbahasa Indonesia.

### 4.5 Otorisasi

- Route privat memakai `auth:sanctum` dan `EnsureActiveAccount`.
- Route admin menambahkan `EnsureAdmin`.
- Kepemilikan data diperiksa di query atau controller, bukan hanya disembunyikan di UI.
- Jangan mengandalkan ID dari body untuk menentukan penulis atau pemilik.

## 5. Validasi

Aturan server dan klien harus konsisten untuk field yang sama:

| Data | Aturan |
| --- | --- |
| Nama pengguna | 2–80 karakter |
| Email | format email, unik, huruf kecil |
| Password | minimal 8 karakter |
| Bio | maks 300 karakter |
| Judul resep | 3–100 karakter |
| Ringkasan resep | 10–200 karakter |
| Cerita resep | 20–1.000 karakter |
| Bahan | minimal 3 item total |
| Langkah | minimal 2 |
| Rating | bilangan bulat 1–5 |
| Komentar | 3–1.000 karakter |
| Kontak | nama 2–80, subjek 4–120, pesan 20–2.000 |
| Foto resep | JPG/JPEG/PNG, maks 5 MB |
| Avatar | JPG/JPEG/PNG/WEBP, maks 2 MB |

Bila aturan berubah, ubah FormRequest, validator frontend, test, dan dokumentasi dalam satu perubahan.

## 6. Testing

| Level | Alat | Fokus |
| --- | --- | --- |
| Unit frontend | Vitest | Helper murni, validasi, formatter, mock repository |
| Komponen frontend | Vitest + RTL | Render, interaksi, state, aksesibilitas dasar |
| E2E frontend | Playwright | Alur kritis, keyboard, responsif, axe |
| Feature backend | PHPUnit | Endpoint, otorisasi, validasi, cascade, seeder |
| Unit backend | PHPUnit | Helper response dan pagination |
| Integrasi lintas stack | Playwright + MySQL | Kontrak nyata frontend ↔ API |

Pedoman:

- Test backend memakai `RefreshDatabase` dan database test terpisah.
- Test frontend tidak boleh bergantung pada urutan eksekusi.
- Assertion E2E memakai teks atau role, bukan selector CSS yang rapuh.
- Setiap bug yang diperbaiki sebaiknya mendapat test regresi.
- Jangan menurunkan cakupan hanya agar CI hijau.

## 7. Git dan issue

Format commit:

```text
type(scope): ringkasan (#issue)
```

Contoh: `feat(public): recipe listing with search (#12)`.

Jenis yang dipakai: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `style`.

Alur:

1. Kerjakan hanya scope issue aktif.
2. Jalankan quality gate.
3. Commit dengan referensi issue.
4. Push ke `origin main` setelah issue selesai.
5. Perbarui `docs/project/issue-traceability.md` bila status berubah.

Jangan force push, reset, atau menghapus pekerjaan orang lain.

## 8. Quality gate

Frontend:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```

Backend:

```bash
php artisan test
vendor/bin/pint --test
```

E2E dijalankan untuk perubahan UI atau alur kritis.

## 9. Keamanan

- Jangan commit `.env`, token, kunci, atau kredensial.
- Kredensial di `legacy/` adalah default lokal dan tidak boleh dipakai ulang.
- Jangan menambah dependency yang tidak dirawat atau tidak jelas asalnya.
- File upload divalidasi tipe, ekstensi, dan ukuran.
- Jangan menampilkan email, role, atau status akun pada DTO publik penulis.
- Periksa otorisasi di server meskipun UI sudah menyembunyikan aksi.

## 10. Dokumentasi

- Perubahan API memperbarui `docs/architecture/api-reference.md`.
- Perubahan skema memperbarui `docs/architecture/data-model.md`.
- Perubahan setup memperbarui `docs/operations/runbook.md`.
- Keputusan arsitektur baru dicatat sebagai ADR di `docs/architecture/decisions/`.
- Gunakan label bukti (`CONFIRMED`, `DOCUMENTED`, `INFERRED`, `UNKNOWN`, `DECISION REQUIRED`) hanya pada dokumen audit.
- Tulis kalimat pendek dan konkret. Hindari klaim tanpa bukti dan angka yang tidak diverifikasi.
