# ADR-0001: Repository dengan adapter mock dan HTTP

**Status:** diterima
**Tanggal:** 29 November 2026
**Konteks:** Phase 1 dibangun tanpa backend, lalu Phase 2 menambahkan Laravel.

## Keputusan

Semua akses data melewati antarmuka repository di `frontend/src/lib/api/repositories.ts`. Ada dua implementasi:

- `mock/` memakai fixture dan `localStorage`, dipakai untuk unit test dan E2E mode mock.
- `http/` memanggil API Laravel, dipakai sebagai default aplikasi.

Pemilihan dilakukan sekali di `src/lib/api/index.ts` berdasarkan `VITE_USE_MOCK`. Komponen tidak mengetahui sumber data.

## Alasan

- Halaman dan test dapat dibangun sebelum backend tersedia.
- Kontrak data tetap satu: tipe domain, bukan bentuk response mentah.
- Perpindahan dari mock ke API tidak mengubah komponen.
- Test unit tetap cepat dan deterministik tanpa database.

## Konsekuensi

- Setiap method baru harus ditambahkan di antarmuka, adapter mock, dan adapter HTTP.
- Perbedaan perilaku mock dan server mungkin terjadi; test integrasi nyata diperlukan.
- Adapter HTTP perlu menangani envelope, pagination, CSRF, dan pemetaan error.

## Alternatif yang ditolak

- **Komponen memanggil `fetch` langsung.** Sulit diuji dan menggandakan logika error.
- **Hanya mock sampai backend selesai.** Menunda verifikasi kontrak dan meninggalkan utang integrasi.
- **Hanya HTTP sejak awal.** Menghambat pengembangan UI dan membuat test bergantung pada database.

## Rujukan

- `frontend/src/lib/api/index.ts`
- `frontend/src/lib/api/http/repositories.ts`
- `frontend/src/lib/api/mock/`
