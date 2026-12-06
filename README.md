# Resep Ibu

Situs resep masakan rumahan yang dimodernisasi dari PHP/MySQL legacy menjadi React + Laravel.

| Fase | Isi | Status |
| --- | --- | --- |
| Phase 1 | Frontend React + TypeScript + Vite + Tailwind, data mock | Selesai dan disetujui |
| Phase 2 | Laravel 13 + MySQL + Sanctum, rating, komentar, moderasi | Terimplementasi di repositori |

## Struktur repositori

```text
resep-ibu/
  frontend/    Aplikasi React
  backend/     API Laravel
  docs/        Produk, arsitektur, desain, audit, operasional
  legacy/      Arsip situs PHP asli; jangan diubah isinya
```

`legacy/` dipertahankan sebagai bukti historis dan sumber audit. Jangan menjalankan atau men-deploy kode legacy.

## Menjalankan aplikasi

Prasyarat: Node.js 22+, PHP 8.4+, Composer, dan MySQL 8.0 (atau MariaDB 10.11 untuk lokal).

Backend:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve --host 127.0.0.1 --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Vite berjalan di `http://localhost:5173` dan mem-proxy `/api` serta `/sanctum` ke backend. Detail konfigurasi, akun demo, dan troubleshooting ada di [runbook](docs/operations/runbook.md).

## Dokumentasi

Mulai dari [indeks dokumentasi](docs/README.md). Dokumen yang paling sering dipakai:

- [Gambaran sistem](docs/architecture/system-overview.md)
- [Referensi API](docs/architecture/api-reference.md)
- [Model data](docs/architecture/data-model.md)
- [Arsitektur frontend](docs/architecture/frontend-architecture.md)
- [Runbook](docs/operations/runbook.md)
- [Konvensi pengembangan](docs/development/conventions.md)
- [PRD](docs/product/PRD.md)
- [Design system](docs/design/design-system.md)
- [Spesifikasi halaman](docs/design/page-specifications.md)
- [Inventaris komponen](docs/design/component-inventory.md)
- [Traceability issue](docs/project/issue-traceability.md)
- [Laporan QA Phase 1](docs/project/phase-1-qa-report.md)

## Alur kerja

1. Setiap pekerjaan mengacu pada satu GitHub Issue.
2. Satu issue selesai → jalankan quality gate → commit → push.
3. Format commit: `type(scope): ringkasan (#nomor-issue)`.
4. Jangan pernah force push, reset, atau menghapus file di luar scope issue.

Quality gate singkat:

```bash
cd frontend && npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build
cd backend && php artisan test && vendor/bin/pint --test
```

## Peringatan legacy

Folder `legacy/` berisi kredensial database lokal default (`root`, password kosong), tanpa autentikasi admin, serta kerentanan SQL injection dan XSS. Nilai tersebut bukan secret aktif, tetapi **jangan dipakai ulang**. Detail ada di [legacy/README.md](legacy/README.md).

## Lisensi aset

Kode asli tidak memiliki pernyataan lisensi. Foto di `legacy/` tampak merupakan unggahan pengguna dan status lisensinya **UNKNOWN**. Lihat [inventaris aset](docs/audit/asset-inventory.md) sebelum mempublikasikan ulang.
