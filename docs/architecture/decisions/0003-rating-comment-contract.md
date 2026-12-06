# ADR-0003: Kontrak rating dan komentar

**Status:** diterima
**Tanggal:** 3 Desember 2026
**Konteks:** Rating dan komentar awalnya di luar scope Phase 1, lalu dipindahkan ke Phase 2 dan diimplementasikan.

## Keputusan

**Rating**

- Satu baris `ratings` per kombinasi `recipe_id` dan `user_id`, dijaga unique index.
- Skor bilangan bulat 1–5, divalidasi di `StoreRatingRequest`.
- Penilaian ulang memperbarui baris yang sama memakai `updateOrCreate`.
- Agregat dihitung saat query (`AVG` dan `COUNT`), tidak disimpan di tabel resep.
- Penulis tidak boleh menilai resepnya sendiri.
- Hanya resep dan kategori aktif yang dapat dinilai.

**Komentar**

- Satu pengguna boleh menulis banyak komentar pada satu resep.
- Komentar baru langsung `visible`; moderasi dilakukan setelah publikasi.
- Status hanya `visible` dan `hidden`.
- Penulis dapat mengubah dan menghapus komentarnya; admin dapat menyembunyikan atau menghapus komentar mana pun.
- Komentar publik dipisahkan dari rating; pengguna tidak harus menilai untuk berkomentar.

## Alasan

- Unique index mencegah duplikasi tanpa transaksi tambahan.
- Agregat saat query menghindari data turunan yang bisa tidak sinkron.
- Moderasi setelah publikasi lebih sederhana untuk volume kecil dan tetap memberi admin kendali.
- Memisahkan rating dan komentar menghindari ketergantungan yang tidak dibutuhkan produk.

## Konsekuensi

- Setiap query resep yang membutuhkan rating harus memuat agregat; lupa memuat menghasilkan `rating: 0`.
- Jumlah penilai demo terbatas, sehingga agregat tidak menyerupai angka fiktif pada desain awal.
- Status komentar belum dijaga constraint database; perubahan nilai harus disertai perubahan aplikasi.
- Endpoint tulis belum memiliki rate limit.

## Alternatif yang ditolak

- **Rating disimpan sebagai kolom agregat di `recipes`.** Rawan drift dan memerlukan update tambahan.
- **Komentar menunggu approval sebelum tampil.** Menambah antrean moderasi dan memperlambat interaksi.
- **Satu komentar per pengguna per resep.** Tidak sesuai kebutuhan diskusi.
- **Rating dan komentar digabung dalam satu tabel ulasan.** Mempersulit aturan dan query.

## Rujukan

- `backend/app/Http/Controllers/Api/V1/Catalog/RatingController.php`
- `backend/app/Http/Controllers/Api/V1/Catalog/CommentController.php`
- `backend/app/Models/Recipe.php`
- `docs/product/PRD.md` §16
