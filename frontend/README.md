# Frontend Resep Ibu

Aplikasi React + TypeScript + Vite + Tailwind CSS untuk situs resep Resep Ibu.

**Status:** final. UI memakai API Laravel sebagai sumber data; fixture mock hanya dipakai untuk test.

## Stack

| Lapisan   | Pilihan                                |
| --------- | -------------------------------------- |
| Build     | Vite                                   |
| UI        | React 19 + TypeScript strict           |
| Styling   | Tailwind CSS v4                        |
| Lint      | oxlint                                 |
| Format    | Prettier                               |
| Unit test | Vitest + React Testing Library + jsdom |
| E2E       | Playwright                             |

## Sumber data

- Default: adapter HTTP di `src/lib/api/http/` yang terhubung ke backend Laravel.
- `VITE_USE_MOCK=true` hanya untuk unit test dan E2E mode mock.
- Dev/preview mem-proxy `/api` dan `/sanctum` ke `http://127.0.0.1:8000`, jadi `npm run dev` cukup dijalankan bersama backend tanpa file `.env`.
- Bila backend berada di host/port lain, salin `.env.example` menjadi `.env.local` lalu sesuaikan `VITE_API_BASE_URL` dan `VITE_CSRF_URL`.

## Perintah

```bash
npm install
npm run dev          # server pengembangan (butuh backend aktif)
npm run build        # build produksi
npm run preview      # pratinjau build
npm run typecheck    # TypeScript strict
npm run lint         # oxlint
npm run lint:fix     # oxlint dengan perbaikan otomatis
npm run format       # Prettier
npm run format:check # cek format
npm run test         # Vitest sekali jalan
npm run test:watch   # Vitest watch
npm run test:e2e     # Playwright mode mock
```

E2E integrasi nyata memerlukan backend aktif di `:8000` dengan database demo yang sudah di-seed:

```bash
VITE_USE_MOCK=false npx playwright test e2e/backend-integration.spec.ts
```

Alias impor: `@/` mengarah ke `src/`.

## Aturan

- Akses data hanya melalui repository di `src/lib/api`; komponen tidak mengimpor fixture langsung.
- Jangan memakai nilai warna langsung di komponen; gunakan token design system.
- Dokumentasi arsitektur: `../docs/architecture/frontend-architecture.md`.

## Quality gate

Sebelum commit, jalankan:

```bash
npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build
```
