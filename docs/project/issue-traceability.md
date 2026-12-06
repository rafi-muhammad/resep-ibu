# Issue Traceability — Resep Ibu

| Item            | Nilai                                        |
| --------------- | -------------------------------------------- |
| Tanggal         | 2 Desember 2026                              |
| Repositori      | `rafi-muhammad/resep-ibu`                    |
| Baseline commit | `65435a6`                                    |
| Jumlah issue    | 28 Phase 1 + 20 issue backend Phase 2                       |
| Milestone       | M0–M6                                                       |
| Status          | Phase 1 selesai; Phase 2 terimplementasi dan terverifikasi  |

## 1. Peta issue

| ID    | Issue                                                       | Judul                                                      | Milestone | Dependencies       | Status     |
| ----- | ----------------------------------------------------------- | ---------------------------------------------------------- | --------- | ------------------ | ---------- |
| M0-01 | [#1](https://github.com/rafi-muhammad/resep-ibu/issues/1)   | Baseline arsip legacy, dokumentasi, struktur               | M0        | —                  | **CLOSED** |
| M1-01 | [#2](https://github.com/rafi-muhammad/resep-ibu/issues/2)   | Scaffold Vite React TS + quality scripts                   | M1        | #1                 | **CLOSED** |
| M1-02 | [#3](https://github.com/rafi-muhammad/resep-ibu/issues/3)   | Design tokens, Nunito, base styles                         | M1        | #2                 | **CLOSED** |
| M1-03 | [#4](https://github.com/rafi-muhammad/resep-ibu/issues/4)   | Form dan feedback primitives                               | M1        | #3                 | **CLOSED** |
| M1-04 | [#5](https://github.com/rafi-muhammad/resep-ibu/issues/5)   | Display, dialog, navigation primitives                     | M1        | #3                 | **CLOSED** |
| M1-05 | [#6](https://github.com/rafi-muhammad/resep-ibu/issues/6)   | Routing, layout, shell, error boundary                     | M1        | #3, #4, #5         | **CLOSED** |
| M1-06 | [#7](https://github.com/rafi-muhammad/resep-ibu/issues/7)   | Domain types, mock repository, fixtures                    | M1        | #2                 | **CLOSED** |
| M1-07 | [#8](https://github.com/rafi-muhammad/resep-ibu/issues/8)   | Demo auth provider dan protected routes                    | M1        | #6, #7             | **CLOSED** |
| M1-08 | [#9](https://github.com/rafi-muhammad/resep-ibu/issues/9)   | Optimasi aset WebP dan mapping                             | M1        | #1                 | **CLOSED** |
| M2-01 | [#10](https://github.com/rafi-muhammad/resep-ibu/issues/10) | Daftar resep, search, filter, pagination, populer          | M2        | #5, #6, #7, #9     | **CLOSED** |
| M2-02 | [#11](https://github.com/rafi-muhammad/resep-ibu/issues/11) | Beranda                                                    | M2        | #8, #10            | **CLOSED** |
| M2-03 | [#12](https://github.com/rafi-muhammad/resep-ibu/issues/12) | Detail resep                                               | M2        | #8, #10            | **CLOSED** |
| M2-04 | [#13](https://github.com/rafi-muhammad/resep-ibu/issues/13) | Indeks dan detail kategori                                 | M2        | #9, #10            | **CLOSED** |
| M2-05 | [#14](https://github.com/rafi-muhammad/resep-ibu/issues/14) | Tentang Kami dan Kontak                                    | M2        | #4, #6, #7, #9     | **CLOSED** |
| M3-01 | [#15](https://github.com/rafi-muhammad/resep-ibu/issues/15) | Login, registrasi, logout                                  | M3        | #8                 | **CLOSED** |
| M3-02 | [#16](https://github.com/rafi-muhammad/resep-ibu/issues/16) | Profil dan ubah password                                   | M3        | #15                | **CLOSED** |
| M3-03 | [#17](https://github.com/rafi-muhammad/resep-ibu/issues/17) | Form berbagi resep                                         | M3        | #4, #15            | **CLOSED** |
| M3-04 | [#18](https://github.com/rafi-muhammad/resep-ibu/issues/18) | Resep saya dan resep disimpan                              | M3        | #12, #15           | **CLOSED** |
| M4-01 | [#19](https://github.com/rafi-muhammad/resep-ibu/issues/19) | Admin shell, dashboard, pengguna                           | M4        | #6, #15            | **CLOSED** |
| M4-02 | [#20](https://github.com/rafi-muhammad/resep-ibu/issues/20) | Admin resep dan kategori                                   | M4        | #10, #19           | **CLOSED** |
| M4-03 | [#21](https://github.com/rafi-muhammad/resep-ibu/issues/21) | Admin pesan, tentang, tim                                  | M4        | #14, #19           | **CLOSED** |
| M5-01 | [#22](https://github.com/rafi-muhammad/resep-ibu/issues/22) | Automated tests dan CI                                     | M5        | #10–#21            | **CLOSED** |
| M5-02 | [#23](https://github.com/rafi-muhammad/resep-ibu/issues/23) | Responsive dan accessibility audit                         | M5        | #10–#21            | **CLOSED** |
| M5-03 | [#24](https://github.com/rafi-muhammad/resep-ibu/issues/24) | Visual QA, docs sync, traceability                         | M5        | #22, #23, #34, #35 | **CLOSED** |
| M6-01 | [#35](https://github.com/rafi-muhammad/resep-ibu/issues/35) | Refresh desain publik: auth, resep, kartu, kontak, tentang | M6        | #23                | **CLOSED** |
| M6-02 | [#34](https://github.com/rafi-muhammad/resep-ibu/issues/34) | Selaraskan permukaan dan kontrol admin                     | M6        | #35                | **CLOSED** |
| M6-03 | [#36](https://github.com/rafi-muhammad/resep-ibu/issues/36) | Bahasa visual ReferensiPage untuk seluruh halaman publik   | M6        | #34, #35           | **CLOSED** |
| M6-04 | [#37](https://github.com/rafi-muhammad/resep-ibu/issues/37) | Unggah foto profil/tim dan lencana pesan belum dibaca      | M6        | #36                | **CLOSED** |

## 2. Requirement → issue

| Requirement                                    | Issue utama |
| ---------------------------------------------- | ----------- |
| FR-PUB-01 Beranda                              | #11         |
| FR-PUB-02 Daftar, search, filter, pagination   | #10         |
| FR-PUB-03 Detail resep                         | #12, #35    |
| FR-PUB-04 Resep populer                        | #10         |
| FR-PUB-05 Indeks kategori                      | #13         |
| FR-PUB-06 Detail kategori                      | #13         |
| FR-PUB-07 Tentang Kami                         | #14, #35    |
| FR-PUB-08 Kontak                               | #14, #35    |
| FR-PUB-09 404 dan error                        | #6          |
| FR-PUB-10 Konsistensi visual publik            | #36         |
| FR-PUB-11 Konten Tentang dan tim terkonfirmasi | #36, #37    |
| FR-ACC-01 Login                                | #15         |
| FR-ACC-02 Registrasi                           | #15         |
| FR-ACC-03 Logout                               | #15         |
| FR-ACC-04 Profil                               | #16         |
| FR-ACC-05 Ubah password                        | #16         |
| FR-ACC-06 Route guard                          | #8, #19     |
| FR-ACC-07 Unggah foto profil                   | #37         |
| FR-CON-01 Berbagi resep                        | #17         |
| FR-CON-02 Resep saya                           | #18         |
| FR-CON-03 Resep disimpan                       | #12, #18    |
| FR-CON-04 Hapus resep sendiri                  | #18         |
| FR-ADM-01 Dashboard                            | #19         |
| FR-ADM-02 Kelola resep                         | #20         |
| FR-ADM-03 Kelola kategori                      | #20         |
| FR-ADM-04 Kelola pengguna                      | #19         |
| FR-ADM-05 Kelola pesan                         | #21         |
| FR-ADM-06 Tentang dan tim                      | #21, #37    |
| FR-ADM-07 Lencana pesan belum dibaca           | #37         |
| FR-SYS-01 Repository                           | #7          |
| FR-SYS-02 Persistensi demo                     | #7          |
| FR-SYS-03 Toast                                | #4          |
| FR-SYS-04 Loading/empty/error                  | #10, #14    |
| FR-SYS-05 Responsif                            | #23         |

## 3. Milestone

| Milestone                   | Nomor | Jumlah issue | Status        |
| --------------------------- | ----- | ------------ | ------------- |
| M0 — Baseline               | 1     | 1            | Selesai       |
| M1 — Foundation             | 2     | 8            | Selesai (8/8) |
| M2 — Public Experience      | 3     | 5            | Selesai (5/5) |
| M3 — Account & Contribution | 4     | 4            | Selesai (4/4) |
| M4 — Admin                  | 5     | 3            | Selesai (3/3) |
| M5 — QA & Handoff           | 6     | 3            | Selesai (3/3) |
| M6 — Design Refresh         | 7     | 4            | Selesai (4/4) |

## 4. Label

Label proyek yang dibuat:

| Label             | Kegunaan                 |
| ----------------- | ------------------------ |
| `type:feature`    | Fitur baru               |
| `type:chore`      | Pekerjaan teknis         |
| `type:docs`       | Dokumentasi              |
| `type:test`       | Testing dan QA           |
| `area:foundation` | Fondasi aplikasi         |
| `area:public`     | Halaman publik           |
| `area:account`    | Akun dan kontribusi      |
| `area:admin`      | Area admin               |
| `area:qa`         | QA dan handoff           |
| `area:design`     | Desain dan sistem visual |

Label bawaan `documentation` dan `accessibility` juga dipakai.

## 5. Riwayat commit

| Commit                 | Isi                                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `4eb2c46`              | Baseline: arsip legacy, 9 dokumen perencanaan, README, AGENTS, .gitignore                                                               |
| Commit dokumentasi ini | Traceability 24 issue dan verifikasi                                                                                                    |
| `e83eac3`              | M1-01: scaffold Vite React TS, Tailwind, Vitest, oxlint, Prettier (#2)                                                                  |
| `f189d04`              | M1-02: design tokens, Nunito, base styles (#3)                                                                                          |
| `cafeb00`              | M1-03: 14 form dan feedback primitives + 29 test (#4)                                                                                   |
| `af38372`              | M1-04: display, dialog, dan navigation primitives + test (#5)                                                                           |
| `80ab3b1`              | M1-04: perbaikan grup font-size kustom di `cn()` (#5)                                                                                   |
| `d4e18be`              | M1-05: router, layout publik, auth, akun, admin shell, error boundary + 10 test (#6)                                                    |
| `1ccf83e`              | M1-06: domain types, 7 repository, adapter mock localStorage, fixtures + 40 test (#7)                                                   |
| `aa6cf34`              | M1-07: auth provider, sesi demo, guard profil/admin, returnTo aman + 24 test auth dan 3 test router (#8)                                |
| `76ae52d`              | M1-08: pipeline WebP, 38 aset media, mapping dan alt, 4 test aset (#9)                                                                  |
| `0d857c2`              | M2-01: /resep dengan RecipeCard, pencarian debounce, filter, sort, pagination, /resep/populer, error state + 17 test (#10)              |
| `762416e`              | M2-02: beranda foto-led, hero pencarian, statistik dari data, 5 populer, 7 kategori, 6 terbaru, CTA berbagi + 5 test (#11)              |
| `3094f23`              | M2-03: detail resep dengan bahan terkelompok, langkah bernomor, simpan, salin tautan, resep terkait, 404 + 6 test (#12)                 |
| `0022405`              | M2-04: indeks 7 kategori, detail kategori dengan hitungan, grid 12 per halaman, 404, empty state + 6 test (#13)                         |
| `80cebb1`              | M2-05: Tentang dengan cerita, nilai, tim placeholder; Kontak dengan validasi inline, sukses demo, pesan ke repository + 14 test (#14)   |
| `abb065b`              | M3-01: form masuk dan daftar, akun demo, toggle kata sandi, returnTo aman, redirect sesi + 19 test (#15)                                |
| `612a076`              | M3-02: profil dengan nama/email/bio/avatar preset, ubah kata sandi, email unik, toast + 20 test (#16)                                   |
| `4c1f2b7`              | M3-03: /bagikan dengan informasi dasar, detail, repeater bahan/langkah, pratinjau foto, resep aktif, daftar resep saya + 13 test (#17)  |
| `659008f`              | M3-04: /profil/resep dengan badge status dan hapus berkonfirmasi, /profil/disimpan dengan lepas simpan + 5 test (#18)                   |
| `fe6281a`              | M4-01: /admin dengan empat statistik, pesan/resep terbaru, /admin/pengguna dengan cari, filter, detail aman, ubah status + 6 test (#19) |
| `7f1e6bf`              | M4-02: /admin/resep dengan filter, ubah status berkonfirmasi, hapus; /admin/kategori CRUD, slug unik, aturan hapus + 8 test (#20)       |
| `4abe98a`              | M4-03: /admin/pesan inbox master-detail dengan status baca dan hapus; /admin/tentang editor konten dan tim + 7 test (#21)               |
| `16d8142`              | M5-01: Playwright 6 alur kritis, stabilisasi Vitest, GitHub Actions quality gate dan E2E Chromium (#22)                                 |
| `23a296f`              | M5-02: audit axe 5 halaman, uji keyboard, responsif 19 halaman × 4 lebar, perbaikan kontras dan fokus awal (#23)                        |
| `cc2fec3`              | M6-01: foto autentikasi, kartu resep dengan bookmark + rating demo, filter cepat, kontak dan tentang baru, provider simpan global (#35) |
| `b97808e`              | M6-02: panel admin, toolbar, tabel, dan detail pesan memakai radius dan fokus yang selaras dengan publik (#34)                          |
| `6461ad4`              | M6-03/M6-04: bahasa visual ReferensiPage, konten Tentang terkonfirmasi, unggah foto profil/tim, lencana pesan belum dibaca (#36, #37)   |

## 6. Verifikasi

| Pemeriksaan                              | Hasil                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Jumlah issue                             | 28 (Phase 1)                                                                                                 |
| Format wajib (7 heading)                 | 24/24 lengkap (issue awal) + issue M6                                                                        |
| Placeholder belum terisi                 | 0                                                                                                            |
| Duplikasi judul                          | 0                                                                                                            |
| Distribusi milestone                     | 1 / 8 / 5 / 4 / 3 / 3 / 2                                                                                    |
| Dependensi tidak valid                   | 0                                                                                                            |
| Issue #1                                 | CLOSED, alasan completed                                                                                     |
| Issue #2                                 | CLOSED, alasan completed                                                                                     |
| Issue #3                                 | CLOSED, alasan completed                                                                                     |
| Issue #4                                 | CLOSED, alasan completed                                                                                     |
| Issue #5                                 | CLOSED, alasan completed                                                                                     |
| Issue #6                                 | CLOSED, alasan completed                                                                                     |
| Issue #7                                 | CLOSED, alasan completed                                                                                     |
| Issue #8                                 | CLOSED, alasan completed                                                                                     |
| Issue #9                                 | CLOSED, alasan completed                                                                                     |
| Issue #10                                | CLOSED, alasan completed                                                                                     |
| Issue #11                                | CLOSED, alasan completed                                                                                     |
| Issue #12                                | CLOSED, alasan completed                                                                                     |
| Issue #13                                | CLOSED, alasan completed                                                                                     |
| Issue #14                                | CLOSED, alasan completed                                                                                     |
| Issue #15                                | CLOSED, alasan completed                                                                                     |
| Issue #16                                | CLOSED, alasan completed                                                                                     |
| Issue #17                                | CLOSED, alasan completed                                                                                     |
| Issue #18                                | CLOSED, alasan completed                                                                                     |
| Issue #19                                | CLOSED, alasan completed                                                                                     |
| Issue #20                                | CLOSED, alasan completed                                                                                     |
| Issue #21                                | CLOSED, alasan completed                                                                                     |
| Issue #22                                | CLOSED, alasan completed                                                                                     |
| Issue #23                                | CLOSED, alasan completed                                                                                     |
| Issue #35                                | CLOSED, alasan completed (desain publik M6-01)                                                               |
| Issue #34                                | CLOSED, alasan completed (penyelarasan admin M6-02)                                                          |
| Issue #36                                | CLOSED, alasan completed (bahasa visual publik M6-03)                                                        |
| Issue #37                                | CLOSED, alasan completed (unggah foto dan lencana pesan M6-04)                                               |
| Issue #24                                | CLOSED, alasan completed (QA dan handoff Phase 1)                                                            |
| Commit implementasi terakhir             | `6461ad4` (finalisasi #36/#37) + commit dokumen QA (#24)                                                     |
| Test data layer (#7)                     | 40 passed                                                                                                    |
| Test auth dan guard (#8)                 | 24 passed + 3 test router                                                                                    |
| Test aset (#9)                           | 4 passed                                                                                                     |
| Test daftar resep (#10)                  | 17 passed (2 file: query dan integrasi halaman)                                                              |
| Test beranda (#11)                       | 5 passed (hero, statistik, section, tautan, error lokal)                                                     |
| Test detail resep (#12)                  | 6 passed (render lengkap, 404, tamu, simpan, salin, error retry)                                             |
| Test kategori (#13)                      | 6 passed (indeks, hitungan, error retry, detail, koreksi halaman, 404, empty state)                          |
| Test konten publik (#14)                 | 14 passed (6 validasi kontak, 8 integrasi tentang dan kontak)                                                |
| Test autentikasi (#15)                   | 19 passed (7 validasi login/registrasi, 12 integrasi masuk dan daftar)                                       |
| Test akun (#16)                          | 20 passed (10 validasi profil/kata sandi, 10 integrasi profil dan keamanan)                                  |
| Test kontribusi (#17)                    | 13 passed (8 validasi resep, 5 integrasi bagikan, resep saya, dan pratinjau)                                 |
| Test resep saya dan tersimpan (#18)      | 5 passed (empty state, hapus berkonfirmasi, batal, lepas simpan, sinkronisasi)                               |
| Test admin (#19)                         | 6 passed (dashboard, guard, cari/filter, ubah status, akun sendiri, detail aman)                             |
| Test admin resep dan kategori (#20)      | 8 passed (filter, ubah status, hapus, CRUD kategori, slug unik, aturan hapus)                                |
| Test admin pesan dan konten (#21)        | 7 passed (inbox dari kontak, status baca persisten, filter, hapus, validasi, sinkronisasi tentang, CRUD tim) |
| Test unggah foto dan lencana (#37)       | Validasi avatar unggahan lulus; E2E unggah foto profil dan lencana pesan admin lulus                         |
| Test E2E alur kritis (#22)               | 6 passed (cari-detail, kategori-detail, login-profil, bagikan, admin hapus, kontak) dalam 23,4 detik         |
| Test desain publik (#35)                 | 3 test kartu resep: rating + kategori, tamu diarahkan login, simpan untuk pengguna masuk                     |
| Audit axe (#23)                          | 5 halaman (beranda, daftar, detail, login, admin) tanpa pelanggaran critical/serious; tag WCAG 2.1 A/AA      |
| Navigasi keyboard (#23)                  | 5 passed (skip link, cari-detail, login Enter, focus trap dialog + Escape, reduced motion)                   |
| Responsif (#23)                          | 19 halaman × 390/768/1024/1440 px tanpa overflow horizontal; 76 screenshot di `test-results/responsive`      |
| Quality gate CI (#22)                    | `.github/workflows/frontend-ci.yml` pada push/PR: typecheck, lint, format, test, build, lalu E2E Chromium    |
| Total test                               | 278 Vitest (34 file) + 30 E2E Playwright; `maxWorkers: 4`, `testTimeout: 30_000`, `retry: 0`                 |
| Responsif daftar resep (#10)             | Grid 1/2/3 kolom pada 390/768/1024/1440 px, tanpa overflow horizontal                                        |
| Responsif beranda (#11)                  | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif detail resep (#12)             | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif kategori (#13)                 | Indeks dan detail 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                          |
| Responsif tentang dan kontak (#14)       | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif masuk dan daftar (#15)         | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif profil dan keamanan (#16)      | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif bagikan dan resep saya (#17)   | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif resep saya dan tersimpan (#18) | 390/768/1024/1440 px tanpa overflow horizontal (diukur lewat CDP)                                            |
| Responsif admin (#19)                    | Dasbor dan pengguna 390/768/1024/1440 px tanpa overflow (tabel menjadi kartu)                                |
| Responsif admin resep dan kategori (#20) | 390/768/1024/1440 px tanpa overflow; kolom sekunder disembunyikan di layar kecil                             |
| Responsif admin pesan dan tentang (#21)  | Inbox dan editor 390/768/1024/1440 px tanpa overflow; daftar dan detail bertumpuk di mobile                  |
| Aset media (#9)                          | 39 berkas, 2,6 MB (legacy 40 MB)                                                                             |
| Batas ukuran aset (#9)                   | Kategori ≤ 40 KB, resep ≤ 120 KB, hero ≤ 250 KB, latar autentikasi ≤ 320 KB                                  |
| Idempotensi skrip aset (#9)              | Hash 39 berkas identik setelah dijalankan ulang                                                              |
| Fixture demo (#7)                        | 24 resep (dengan rating demo read-only), 7 kategori, 4 pengguna, 6 pesan, 3 tim                              |
| Fixture diimpor komponen                 | 0 (hanya `src/lib/api` dan `src/mocks`)                                                                      |
| File terlacak                            | 479                                                                                                          |
| File terlarang di Git                    | 0                                                                                                            |
| Fingerprint legacy                       | `e054d179...977212` (identik)                                                                                |

## 7. Aturan pembaruan

1. Setiap issue yang selesai dicatat tanggal dan commit-nya di dokumen ini.
2. Jangan mengubah nomor issue; tautkan issue baru bila scope berubah.
3. Jika dependensi berubah, perbarui issue terkait dan tabel ini.
4. Status di sini harus sama dengan status di GitHub.

## 8. Status pengembangan backend

Peta dan jumlah 24 issue pada bagian sebelumnya tetap mencakup lingkup frontend. Pengembangan backend Laravel + MySQL dilacak terpisah melalui issue #25–#32.

| Issue | Lingkup | Status | Commit utama |
| ----- | ------- | ------ | ------------ |
| [#25](https://github.com/rafi-muhammad/resep-ibu/issues/25) | Keputusan kontrak dan semantik API | **CLOSED** | `dc332ba`, `ff5e9d1` |
| [#26](https://github.com/rafi-muhammad/resep-ibu/issues/26) | Fondasi Laravel, schema, dan MySQL | **CLOSED** | `14f32c8` |
| [#27](https://github.com/rafi-muhammad/resep-ibu/issues/27) | Sanctum auth, profil, dan password | **CLOSED** | `f83dcc5` |
| [#28](https://github.com/rafi-muhammad/resep-ibu/issues/28) | API katalog publik dan kontak | **CLOSED** | `424d6b3` |
| [#29](https://github.com/rafi-muhammad/resep-ibu/issues/29) | Resep milik pengguna, simpanan, dan upload | **CLOSED** | `8fddc55` |
| [#30](https://github.com/rafi-muhammad/resep-ibu/issues/30) | API pengelolaan admin | **CLOSED** | `9c90b17` |
| [#31](https://github.com/rafi-muhammad/resep-ibu/issues/31) | Runbook dan verifikasi MySQL mandiri | **CLOSED** | `83aeabd`, `1f87e3c`, `66c7015` |
| [#32](https://github.com/rafi-muhammad/resep-ibu/issues/32) | Tracker delivery backend | **CLOSED** | — |
| [#38](https://github.com/rafi-muhammad/resep-ibu/issues/38) | Kontrak rating dan komentar (Phase 2) | **CLOSED** | `8d0132a` |
| [#39](https://github.com/rafi-muhammad/resep-ibu/issues/39) | Rating schema, agregat, dan API tulis | **CLOSED** | `b7c9f51` |
| [#40](https://github.com/rafi-muhammad/resep-ibu/issues/40) | Topik kontak dan upload avatar | **CLOSED** | `07513d1` |
| [#41](https://github.com/rafi-muhammad/resep-ibu/issues/41) | Demo seeder untuk integrasi frontend | **CLOSED** | `b7bd941` |
| [#42](https://github.com/rafi-muhammad/resep-ibu/issues/42) | Konsistensi API dan error handling | **CLOSED** | `e951831` |
| [#43](https://github.com/rafi-muhammad/resep-ibu/issues/43) | HTTP adapter dan error mapping frontend | **CLOSED** | `a480cdb` |
| [#44](https://github.com/rafi-muhammad/resep-ibu/issues/44) | Verifikasi alur dan error API | **CLOSED** | `fb0ab6e` |
| [#45](https://github.com/rafi-muhammad/resep-ibu/issues/45) | Sinkronisasi dokumentasi dan traceability | **CLOSED** | `10d4a7b` |
| [#46](https://github.com/rafi-muhammad/resep-ibu/issues/46) | Backend komentar pengguna dan moderasi admin | **CLOSED** | `d9feb91` |
| [#47](https://github.com/rafi-muhammad/resep-ibu/issues/47) | Repository komentar frontend (mock dan HTTP) | **CLOSED** | `353989f` |
| [#48](https://github.com/rafi-muhammad/resep-ibu/issues/48) | UI rating dan komentar pengguna | **CLOSED** | `e516e4b` |
| [#49](https://github.com/rafi-muhammad/resep-ibu/issues/49) | Integrasi end-to-end rating dan komentar | **CLOSED** | `a8d8aa5` |
| [#50](https://github.com/rafi-muhammad/resep-ibu/issues/50) | Perbaiki format about-page agar Frontend CI hijau | **CLOSED** | `99a673b` |
| [#51](https://github.com/rafi-muhammad/resep-ibu/issues/51) | Gate suite integrasi backend di mode mock | **CLOSED** | `63f8858` |
| [#52](https://github.com/rafi-muhammad/resep-ibu/issues/52) | Finalisasi tampilan: hapus label demo/Phase dan pakai data database | **CLOSED** | `05da16e` |

Verifikasi terakhir (6 Desember 2026): backend `69 test / 553 assertion` lulus terhadap MySQL/MariaDB, `pint --test` bersih; frontend `303 test` lulus, `typecheck`, `oxlint`, dan `format:check` bersih; build produksi berhasil. Playwright integrasi nyata `11/11` lulus terhadap backend `:8000` dengan database seed, sedangkan mode mock menjalankan `30 test` dan melewati suite integrasi secara otomatis. Aplikasi kini memakai adapter HTTP (`frontend/src/lib/api/http/`) secara default; mock hanya dipakai unit test dan E2E mode mock. Seluruh label demo/Phase telah dihapus dari UI, kotak akun demo di halaman masuk dihilangkan, dan data seed memakai email `@resepibu.id` serta nama/bio tanpa kata demo. Rating dan komentar tersedia di UI publik, dan admin memiliki halaman moderasi `/admin/komentar`.

## 9. Tindak lanjut hardening

Audit dokumentasi Desember 2026 menemukan beberapa celah yang tidak mengubah kontrak saat ini, tetapi perlu ditutup sebelum trafik publik. Temuan dicatat sebagai issue terpisah agar tidak mencampur pekerjaan dokumentasi dengan perubahan perilaku.

| Issue | Lingkup | Status |
| ----- | ------- | ------ |
| [#53](https://github.com/rafi-muhammad/resep-ibu/issues/53) | Rate limit endpoint tulis rating dan komentar | **OPEN** |
| [#54](https://github.com/rafi-muhammad/resep-ibu/issues/54) | Constraint database untuk `recipe_comments.status` dan `ratings.score` | **OPEN** |
| [#55](https://github.com/rafi-muhammad/resep-ibu/issues/55) | Guard status resep pada hapus rating | **OPEN** |
| [#56](https://github.com/rafi-muhammad/resep-ibu/issues/56) | Smoke test frontend terhadap backend nyata di CI | **OPEN** |
| [#57](https://github.com/rafi-muhammad/resep-ibu/issues/57) | Selaraskan versi PHP di CI dengan `composer.json` | **OPEN** |
