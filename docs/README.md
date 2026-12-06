# Dokumentasi Resep Ibu

Repositori ini berisi dua aplikasi yang berjalan bersama: frontend React di `frontend/` dan API Laravel di `backend/`. Dokumentasi di folder ini menjelaskan produk, keputusan desain, arsitektur, operasional, dan hasil audit.

Terakhir diselaraskan dengan kode: 6 Desember 2026.

## Status proyek

| Fase | Isi | Status |
| --- | --- | --- |
| Phase 1 | Frontend React, TypeScript, Vite, Tailwind, data mock | Selesai dan disetujui |
| Phase 2 | Laravel 13, MySQL, Sanctum, rating, komentar, moderasi | Terimplementasi di repositori |

Frontend memakai API Laravel sebagai sumber data default. Data mock dipertahankan untuk unit test dan E2E mode mock.

## Mulai dari mana

**Kontributor baru**

1. [Gambaran sistem](architecture/system-overview.md) — bagaimana frontend dan backend terhubung.
2. [Konvensi pengembangan](development/conventions.md) — aturan kode, test, dan commit.
3. [Runbook](operations/runbook.md) — menyalakan kedua aplikasi di mesin lokal.

**Mengerjakan fitur**

1. [Referensi API](architecture/api-reference.md) — endpoint, payload, dan error.
2. [Model data](architecture/data-model.md) — tabel, relasi, dan invariant.
3. [PRD](product/PRD.md) — perilaku produk yang disetujui.

**Mengoperasikan aplikasi**

1. [Runbook](operations/runbook.md) — setup, seed, test, deploy, dan troubleshooting.
2. [Gambaran sistem](architecture/system-overview.md) — batas dan ketergantungan.

**Meninjau desain**

1. [Design system](design/design-system.md) — warna, tipografi, dan token.
2. [Spesifikasi halaman](design/page-specifications.md) — layout dan acceptance criteria.
3. [Inventaris komponen](design/component-inventory.md) — komponen yang tersedia.

## Peta dokumen

| Dokumen | Isi | Audiens |
| --- | --- | --- |
| [`product/PRD.md`](product/PRD.md) | Requirement produk, persona, alur, dan kontrak rating/komentar | Produk, engineering |
| [`architecture/system-overview.md`](architecture/system-overview.md) | Topologi, lifecycle request, auth, upload, batas sistem | Engineering |
| [`architecture/frontend-architecture.md`](architecture/frontend-architecture.md) | Struktur frontend, routing, repository, state, testing | Frontend |
| [`architecture/api-reference.md`](architecture/api-reference.md) | Referensi endpoint dan kontrak request/response | Frontend, backend, QA |
| [`architecture/data-model.md`](architecture/data-model.md) | ERD, tabel, indeks, cascade, dan invariant | Backend, data |
| [`architecture/backend-plan.md`](architecture/backend-plan.md) | Rencana backend dan keputusan kontrak (dokumen historis) | Backend |
| [`architecture/decisions/`](architecture/decisions/) | Catatan keputusan arsitektur (ADR) | Engineering |
| [`operations/runbook.md`](operations/runbook.md) | Setup lokal, test, deploy, dan troubleshooting | Operator, engineering |
| [`development/conventions.md`](development/conventions.md) | Gaya kode, lapisan, test, git, dan pemeliharaan dokumen | Semua kontributor |
| [`design/design-system.md`](design/design-system.md) | Token visual dan aturan aksesibilitas | Desain, frontend |
| [`design/page-specifications.md`](design/page-specifications.md) | Spesifikasi tiap halaman | Desain, frontend, QA |
| [`design/component-inventory.md`](design/component-inventory.md) | Daftar komponen dan tanggung jawabnya | Frontend |
| [`audit/codebase-audit.md`](audit/codebase-audit.md) | Audit kode legacy | Engineering |
| [`audit/feature-inventory.md`](audit/feature-inventory.md) | Pemetaan fitur legacy ke keputusan produk | Produk |
| [`audit/asset-inventory.md`](audit/asset-inventory.md) | Sumber dan lisensi aset | Desain, legal |
| [`audit/open-questions.md`](audit/open-questions.md) | Keputusan final dan pertanyaan yang masih terbuka | Produk |
| [`project/issue-traceability.md`](project/issue-traceability.md) | Peta issue, commit, dan status verifikasi | Manajemen proyek |
| [`project/phase-1-qa-report.md`](project/phase-1-qa-report.md) | Laporan QA dan handoff Phase 1 | QA, manajemen |

## Konvensi penulisan

Dokumen audit memakai label berikut agar pembaca tahu kekuatan bukti:

- **CONFIRMED** — terlihat langsung di kode, test, atau konfigurasi.
- **DOCUMENTED** — ditetapkan di dokumen produk atau desain.
- **INFERRED** — disimpulkan dari alur, belum dikunci sebagai aturan.
- **UNKNOWN** — belum ada bukti.
- **DECISION REQUIRED** — perlu keputusan pemilik produk sebelum diimplementasikan.

Dokumen arsitektur dan operasional memakai bahasa deskriptif tanpa label, karena isinya diverifikasi terhadap kode saat ditulis. Jika kode berubah, perbarui dokumen pada commit yang sama.

## Menjaga dokumentasi tetap benar

1. Perubahan kontrak API wajib memperbarui `architecture/api-reference.md`.
2. Perubahan skema wajib memperbarui `architecture/data-model.md`.
3. Perubahan perintah setup atau environment wajib memperbarui `operations/runbook.md`.
4. Fitur yang selesai dicatat di `project/issue-traceability.md`.
5. Jangan menambah angka, metrik, atau nama orang tanpa sumber di repositori.
