# ADR-0004: Data demo dari seeder MySQL

**Status:** diterima
**Tanggal:** 29 November 2026
**Konteks:** Frontend Phase 1 memakai 24 resep fixture. Backend membutuhkan data yang sama untuk pengembangan dan E2E integrasi.

## Keputusan

`DemoSeeder` membuat data awal di MySQL dan meniru fixture frontend:

- 4 pengguna, 7 kategori, 24 resep, 48 rating, 8 komentar, 6 pesan, 3 anggota tim, dan 1 konten tentang.
- Seeder idempoten: baris dicari berdasarkan kunci alami lalu diperbarui.
- Rating dihitung dari tabel `ratings`, bukan angka statis.
- Akun demo memakai password `resepibu123` dan hanya untuk lingkungan lokal.
- `DatabaseSeeder` memanggil `DemoSeeder`; tidak ada seeder produksi terpisah.

## Alasan

- Satu sumber data untuk pengembangan, screenshot, dan E2E integrasi.
- Data relasional realistis untuk menguji agregat, pagination, dan moderasi.
- Idempoten agar aman dijalankan ulang tanpa menghapus database.
- Tidak perlu menjaga dua set fixture yang berbeda antara frontend dan backend.

## Konsekuensi

- `migrate:fresh --seed` menghapus seluruh data. Jangan dijalankan pada database bersama.
- Perubahan fixture frontend sebaiknya diikuti perubahan seeder agar UI dan API tidak menyimpang.
- Kredensial demo tidak boleh dipakai di produksi.
- Jumlah rating terbatas pada akun demo, sehingga angka agregat berbeda dari desain awal.

## Alternatif yang ditolak

- **Factory acak.** Sulit dipakai untuk screenshot dan assertion E2E yang stabil.
- **Dump SQL statis.** Tidak fleksibel terhadap perubahan skema.
- **Data produksi.** Tidak tersedia dan tidak boleh dipakai untuk demo.

## Rujukan

- `backend/database/seeders/DemoSeeder.php`
- `backend/database/seeders/DatabaseSeeder.php`
- `backend/README.md`
