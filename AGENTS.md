# AGENTS.md — Resep Ibu

Panduan untuk agen AI yang bekerja di repositori ini.

## Konteks proyek

Resep Ibu adalah situs resep masakan rumahan yang dimodernisasi dua fase:

- **Phase 1 (selesai):** React + TypeScript + Vite + Tailwind CSS dengan data mock. Dipertahankan sebagai cara kerja unit test dan E2E mode mock.
- **Phase 2 (terimplementasi):** Laravel 13 + MySQL + Sanctum, termasuk autentikasi, profil, upload, rating, komentar, dan moderasi admin.

Frontend memakai API Laravel sebagai sumber data default. Jangan mengembalikan aplikasi ke data mock sebagai perilaku runtime.

## Sumber kebenaran

1. Kode di `legacy/` adalah bukti historis. Jangan mengubah isinya.
2. Dokumen di `docs/` adalah acuan produk, desain, dan arsitektur.
3. GitHub Issues adalah acuan eksekusi. Satu issue = satu unit pekerjaan.
4. Jangan mengarang fitur, metrik, nama orang, atau data yang tidak ada buktinya. Gunakan label **CONFIRMED**, **DOCUMENTED**, **INFERRED**, **UNKNOWN**, **DECISION REQUIRED** pada dokumen audit.

## Batasan Phase 1 (historis)

Bagian ini menjelaskan kondisi saat Phase 1 ditutup. Jangan memakainya untuk membatasi Phase 2 yang sudah berjalan.

- Tidak ada backend, API, database, atau autentikasi sungguhan.
- Tidak ada input rating/ulasan, komentar, atau penghitung viewer. Rating hanya data demo read-only (`rating`, `ratingCount`).
- Tidak ada halaman lupa password atau login Facebook.
- Autentikasi demo memakai `localStorage`, bukan keamanan nyata.
- Jangan menambahkan dependency tanpa alasan yang tercatat di issue.
- Jangan membuat komponen duplikat; gunakan varian props.

## Scope Phase 2 (terimplementasi)

- **Rating dan komentar pengguna sudah diimplementasikan.** Kontrak produk ada di `docs/product/PRD.md` §16; perilaku teknis ada di `docs/architecture/api-reference.md` dan `docs/architecture/decisions/0003-rating-comment-contract.md`.
- Aturan yang berlaku: satu penilaian per pengguna per resep, skor 1–5, penulis tidak menilai resep sendiri, komentar 3–1.000 karakter, moderasi `visible`/`hidden`, dan admin dapat menghapus komentar.
- Rating demo read-only pada Phase 1 sudah diganti agregat nyata dari tabel `ratings`.
- Hal yang belum diputuskan: rate limit endpoint tulis, constraint database untuk `status` komentar dan `score`, serta kebijakan retensi data pengguna nonaktif. Catat sebagai pertanyaan, jangan diam-diam mengubah kontrak.
- Jangan menambah fitur baru di luar issue yang disetujui.

## Peta dokumentasi

1. `docs/README.md` — indeks dan urutan baca.
2. `docs/architecture/system-overview.md` — topologi dan batas sistem.
3. `docs/architecture/api-reference.md` — kontrak endpoint.
4. `docs/architecture/data-model.md` — skema dan invariant.
5. `docs/operations/runbook.md` — setup, test, deploy, troubleshooting.
6. `docs/development/conventions.md` — aturan kode dan test.
7. `docs/architecture/decisions/` — ADR.

## Stack dan konvensi

- Frontend: React 19 + TypeScript strict + Vite + Tailwind CSS + React Router + Lucide React.
- Backend: Laravel 13 + PHP 8.4+ + MySQL 8.0 + Sanctum.
- Vitest + React Testing Library; Playwright untuk alur kritis; PHPUnit untuk backend.
- Lint frontend memakai **oxlint** (bukan ESLint), format memakai Prettier, dan backend memakai Pint.
- Tidak ada state management library; gunakan Context untuk auth, toast, dan resep tersimpan.
- Struktur fitur: `frontend/src/features/<domain>`; primitif di `frontend/src/components/ui`.
- Akses data hanya melalui repository di `frontend/src/lib/api`; komponen tidak mengimpor fixture langsung.
- Bahasa UI: Indonesia. Nama variabel dan tipe: Inggris.
- Backend berlapis: FormRequest → Controller → Action/Model → Resource. Jangan mengembalikan model Eloquent langsung.

## Identitas visual

- Brown `#583217`, Terracotta `#DE876B`, Cream `#FFF7E5`, Beige `#FBE8D5`, aksen aksi `#A34E2E`.
- Font tunggal: Nunito.
- Terracotta tidak boleh dipakai untuk teks kecil di atas cream (kontras 2,53:1).
- Detail lengkap: `docs/design/design-system.md`.

## Git dan issue

1. Kerjakan hanya scope issue yang sedang aktif.
2. Sebelum commit frontend: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`, `npm run build`.
3. Sebelum commit backend: `php artisan test` dan `vendor/bin/pint --test`.
4. Commit: `type(scope): ringkasan (#issue)`, contoh `feat(public): recipe listing with search (#12)`.
5. Push ke `origin main` setelah setiap issue selesai.
6. Jangan force push, reset, atau menghapus pekerjaan pengguna.
7. Perbarui `docs/project/issue-traceability.md` bila status issue berubah.
8. Perubahan API, skema, atau setup wajib menyertakan pembaruan dokumen terkait di `docs/`.

## Keamanan

- Jangan menambahkan `.env`, token, kunci, atau kredensial ke repositori.
- Folder `.agents/` adalah tooling lokal dan di-gitignore.
- Kredensial di `legacy/` adalah default lokal dan tidak boleh dipakai ulang.

## Kualitas

- Setiap halaman harus responsif pada 390, 768, 1024, dan 1440 px.
- Tidak ada link mati atau tombol tanpa aksi.
- Fokus keyboard terlihat, label form eksplisit, kontras AA, dukungan `prefers-reduced-motion`.
- Empty state, loading state, dan error state wajib ada untuk daftar dan form.
