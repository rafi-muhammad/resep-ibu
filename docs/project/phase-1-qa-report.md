# Laporan QA & Handoff Phase 1 — Resep Ibu

| Item                        | Nilai                                                     |
| --------------------------- | --------------------------------------------------------- |
| Tanggal                     | 2 Desember 2026                                           |
| Phase                       | Phase 1 — frontend React + data demo                      |
| Status                      | Selesai, siap handoff ke Phase 2                          |
| Baseline sebelum finalisasi | `65435a6`                                                 |
| Lingkup                     | Seluruh halaman publik, autentikasi, akun, admin, dan 404 |

## 1. Ringkasan

Phase 1 menutup seluruh requirement produk dengan data mock di `localStorage`. Tidak ada backend, API, database, atau autentikasi nyata yang dipakai aplikasi frontend. Pekerjaan final mencakup penyelarasan bahasa visual ReferensiPage, konten Tentang yang telah dikonfirmasi, unggah foto profil/tim demo, serta lencana pesan belum dibaca di admin.

## 2. Yang selesai

| Area              | Bukti                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| Navigasi publik   | Navbar 80 px, wordmark logo, nav pill, search pill desktop, menu mobile, footer empat kolom dengan route nyata    |
| Beranda           | Hero dua kolom, pencarian, chip kategori, statistik dari data demo, kartu populer/terbaru, CTA                    |
| Katalog           | Pencarian, filter kategori, urutan, pagination, empty/loading/error state, responsif 390–1440 px                  |
| Detail & kategori | Detail resep, simpan bookmark, kategori, resep terkait, 404                                                       |
| Tentang           | Judul, cerita, nilai, statistik dari data demo, tim Rafi Muhammad, Ardar Azizah, Muhammad Rahmad Jalaludin        |
| Kontak            | Form dengan field topik, validasi inline, sukses demo, pesan masuk ke admin                                       |
| Autentikasi       | Login/registrasi demo, panel foto, validasi, redirect aman                                                        |
| Akun              | Profil, unggah foto profil, ubah password, resep saya, resep disimpan                                             |
| Admin             | Shell/sidebar, dashboard, resep, kategori, pengguna, pesan dengan lencana belum dibaca, Tentang + unggah foto tim |
| Aksesibilitas     | Skip link, fokus terlihat, kontras AA, label form, `prefers-reduced-motion`, audit axe tanpa critical/serious     |

## 3. Screenshot QA

Screenshot diambil dari aplikasi yang berjalan pada empat lebar. Semua file berada di `docs/qa/screenshots/`.

| Halaman     | 390 px                                 | 768 px                                 | 1024 px                                  | 1440 px                                  |
| ----------- | -------------------------------------- | -------------------------------------- | ---------------------------------------- | ---------------------------------------- |
| Beranda     | [390](../qa/screenshots/beranda-390.jpg)     | [768](../qa/screenshots/beranda-768.jpg)     | [1024](../qa/screenshots/beranda-1024.jpg)     | [1440](../qa/screenshots/beranda-1440.jpg)     |
| Admin pesan | [390](../qa/screenshots/admin-pesan-390.jpg) | [768](../qa/screenshots/admin-pesan-768.jpg) | [1024](../qa/screenshots/admin-pesan-1024.jpg) | [1440](../qa/screenshots/admin-pesan-1440.jpg) |

Suite E2E juga menghasilkan screenshot seluruh halaman (19 halaman × 4 lebar) di `frontend/test-results/responsive/` setiap kali `npm run test:e2e` dijalankan. Direktori tersebut bersifat artefak lokal, bukan sumber dokumen.

## 4. Quality gate

| Pemeriksaan | Perintah               | Hasil                                             |
| ----------- | ---------------------- | ------------------------------------------------- |
| Typecheck   | `npm run typecheck`    | Lulus                                             |
| Lint        | `npm run lint`         | Lulus                                             |
| Format      | `npm run format:check` | Lulus                                             |
| Unit test   | `npm run test`         | 34 file, 278 test lulus                           |
| Build       | `npm run build`        | Lulus (peringatan chunk >500 kB, bukan kegagalan) |
| E2E         | `npm run test:e2e`     | 30 test lulus (kritis, keyboard, axe, responsif)  |

## 5. Risiko dan batasan Phase 1

| Risiko                                                    | Dampak                                           | Mitigasi / rencana Phase 2                                           |
| --------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------- |
| Foto unggahan disimpan sebagai data URL di `localStorage` | Kuota browser terbatas dan tidak portabel        | Phase 2 mengganti dengan endpoint upload dan URL publik              |
| Autentikasi demo memakai `localStorage`                   | Bukan keamanan nyata                             | Phase 2 memakai Sanctum dan route guard server                       |
| Data hilang bila `localStorage` dibersihkan               | Reset ke seed demo                               | Dapat diterima untuk Phase 1; Phase 2 memakai database               |
| Bundle utama >500 kB                                      | Waktu muat awal lebih tinggi                     | Code splitting dapat dilakukan saat integrasi API                    |
| Aset legacy berlisensi UNKNOWN                            | Tidak boleh dipublikasikan ulang tanpa keputusan | Gunakan aset yang sudah dipetakan di `docs/audit/asset-inventory.md` |

## 6. Handoff ke Phase 2

1. Kontrak data yang dipakai frontend sudah terpusat di `frontend/src/lib/api`; ganti adapter mock dengan klien API tanpa mengubah komponen.
2. Tipe domain di `frontend/src/lib/api/types.ts` menjadi acuan payload API.
3. Alur yang perlu dipetakan ke backend: autentikasi, profil + upload foto, resep milik pengguna, simpan resep, kontak, admin pesan/resep/kategori/pengguna/tentang.
4. Perilaku yang harus dipertahankan: empty/loading/error state, validasi inline, toast, fokus error pertama, dan responsif 390/768/1024/1440 px.
5. Dokumen acuan: `docs/product/PRD.md`, `docs/design/page-specifications.md`, `docs/architecture/backend-plan.md`, `docs/project/issue-traceability.md`.
