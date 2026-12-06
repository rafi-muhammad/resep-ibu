# Design System — Resep Ibu "Dapur Hangat"

| Item | Nilai |
| --- | --- |
| Versi | 1.0 |
| Tanggal | 19 November 2026 |
| Arah | Modern Refresh, photo-led editorial |
| Font | Nunito |
| Palet inti | Cream `#FFF7E5`, Brown `#583217`, Terracotta `#DE876B`, Beige `#FBE8D5` |

## 1. Prinsip

1. **Foto yang bercerita.** Foto makanan adalah fokus; UI tidak boleh bersaing dengannya.
2. **Hangat, bukan ramai.** Cream dan cokelat menjadi kanvas; terracotta hanya aksen.
3. **Satu section, satu tujuan.** Tidak ada carousel bertumpuk, tabs berlebihan, atau efek dekoratif.
4. **Jelas sebelum cantik.** Hierarki, label, dan kontras mendahului ornamen.
5. **Tenang.** Gerakan halus, bayangan tipis, tanpa glassmorphism atau gradient dekoratif.

## 2. Identitas visual

- Nama UI: **Resep Ibu**. Wordmark logo: **ResepIbu**.
- Logo: `Logo.png` (310×80) untuk header/footer; `Logobl.png` untuk header ringkas.
- Ilustrasi mangkuk (`Frame105.png`) boleh dipakai sebagai motif di area auth atau hero, bukan sebagai latar penuh yang mengganggu teks.
- Tidak menambahkan font serif, maskot baru, atau ilustrasi stok.

## 3. Design tokens

```css
:root {
  /* Permukaan */
  --color-bg: #FFF7E5;            /* cream */
  --color-surface: #FBE8D5;       /* beige */
  --color-surface-strong: #F3D9BF;
  --color-inverse: #583217;       /* brown */

  /* Teks */
  --color-ink: #2B1B10;
  --color-brown: #583217;
  --color-muted: #6F5B4B;
  --color-ink-inverse: #FFF7E5;

  /* Aksi dan aksen */
  --color-accent: #DE876B;        /* terracotta, dekoratif */
  --color-action: #A34E2E;
  --color-action-hover: #8E3F24;
  --color-focus: #583217;

  /* Garis dan status */
  --color-border: #E3CFB8;        /* dekoratif */
  --color-field-border: #96775C;  /* ≥3:1 */
  --color-success: #2F6B4F;
  --color-danger: #A3271C;

  /* Tipografi */
  --font-sans: "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-display: clamp(2.5rem, 5vw, 4rem);
  --text-h1: clamp(2rem, 4vw, 3rem);
  --text-h2: clamp(1.5rem, 3vw, 2.25rem);
  --text-h3: 1.25rem;
  --text-body: 1rem;
  --text-lg: 1.125rem;
  --text-small: 0.875rem;
  --text-label: 0.75rem;

  /* Spasi */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 24px; --space-6: 32px;
  --space-7: 48px; --space-8: 64px; --space-9: 80px;
  --space-10: 96px;

  /* Bentuk */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-2xl: 36px;
  --radius-full: 999px;

  --shadow-sm:
    0 2px 8px -1px rgba(88, 50, 23, 0.06),
    0 1px 3px -1px rgba(88, 50, 23, 0.04);
  --shadow-md:
    0 8px 24px -4px rgba(88, 50, 23, 0.08),
    0 2px 6px -2px rgba(88, 50, 23, 0.04);
  --shadow-lg:
    0 20px 35px -8px rgba(88, 50, 23, 0.12),
    0 8px 16px -6px rgba(88, 50, 23, 0.06);

  /* Layout */
  --container: 1280px;
  --gutter: 24px;

  /* Gerak */
  --motion-fast: 180ms;
  --motion-base: 240ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
```

Komponen **wajib** memakai token, bukan nilai hex langsung.

## 4. Kontras (terukur)

| Teks | Latar | Rasio | Status |
| --- | --- | --- | --- |
| `#2B1B10` | `#FFF7E5` | 15,54:1 | AAA |
| `#583217` | `#FFF7E5` | 10,45:1 | AAA |
| `#6F5B4B` | `#FFF7E5` | 6,01:1 | AA |
| `#A34E2E` | `#FFF7E5` | 5,34:1 | AA |
| `#FFFFFF` | `#A34E2E` | 5,70:1 | AA |
| `#FFF7E5` | `#A34E2E` | 5,34:1 | AA |
| `#2B1B10` | `#FBE8D5` | 13,90:1 | AAA |
| `#6F5B4B` | `#FBE8D5` | 5,38:1 | AA |
| `#A34E2E` | `#FBE8D5` | 4,78:1 | AA |
| `#2B1B10` | `#DE876B` | 6,14:1 | AA |
| `#DE876B` | `#FFF7E5` | 2,53:1 | **Gagal — jangan untuk teks** |
| `#583217` | `#DE876B` | 4,13:1 | **Gagal untuk teks normal** |
| `#FFF7E5` | `#583217` | 10,45:1 | AAA |
| `#FBE8D5` | `#583217` | 9,35:1 | AAA |

Aturan:

- Terracotta hanya untuk bidang dekoratif, badge, garis, atau ikon besar dengan teks `#2B1B10`.
- Tautan memakai `--color-action` dan bergaris bawah saat inline.
- Jangan menaruh teks kecil putih di atas terracotta.

## 5. Tipografi

Font tunggal **Nunito** (Google Fonts, variable weight 400–800).

| Peran | Ukuran | Weight | Line-height | Tracking |
| --- | --- | --- | --- | --- |
| Display | `--text-display` | 800 | 1,05 | -0,02em |
| H1 | `--text-h1` | 800 | 1,1 | -0,02em |
| H2 | `--text-h2` | 800 | 1,15 | -0,01em |
| H3 | `--text-h3` | 700 | 1,3 | 0 |
| Body besar | `--text-lg` | 400 | 1,65 | 0 |
| Body | `--text-body` | 400 | 1,65 | 0 |
| Small | `--text-small` | 400/600 | 1,5 | 0 |
| Label/eyebrow | `--text-label` | 800 | 1,2 | 0,12em, uppercase |

Batas panjang baris: 65–72 karakter. Jangan memakai weight di bawah 400 untuk paragraf.

## 6. Layout

- Container maksimum 1280 px, gutter 24 px (20 px di mobile).
- Grid 12 kolom; jarak antar kartu 24 px desktop, 16 px mobile.
- Section padding: 80–96 px desktop, 48–56 px mobile.
- Grid resep: 4 kolom ≥1024, 2 kolom 640–1023, 1 kolom <640.
- Grid kategori: 7 kolom ≥1280, 4 kolom ≥1024, 3 kolom ≥640, 2 kolom mobile.
- Lebar form maksimum 560 px; form auth dalam kartu 420–460 px.
- Header tinggi 80 px; sticky dengan latar cream transparan dan border bawah.

Breakpoint:

```text
sm  640px
md  768px
lg  1024px
xl  1280px
2xl 1440px
```

## 7. Bentuk, garis, bayangan

- Radius: tombol dan select `999px` (pill), input dan field `12px`, kartu `16px`, panel sedang `24px`, hero/panel besar `36px`, avatar/badge `999px`.
- Border default 1 px `--color-border`; border input 1 px `--color-field-border`.
- Bayangan hangat: `--shadow-sm` untuk kartu diam, `--shadow-md` saat hover, `--shadow-lg` untuk hero dan panel mengambang.
- Tidak ada border + shadow tebal bersamaan.

## 8. Gerak

- Durasi 180 ms untuk hover/fokus, 240 ms untuk panel/dialog.
- Easing `--ease-out`.
- Hover kartu: naik 2 px, gambar zoom 1,02, bayangan `--shadow-md`.
- Dialog: fade + scale 0,98 → 1.
- Hormati `prefers-reduced-motion: reduce`: hilangkan transform dan transisi.

## 9. Ikon

- Gunakan **Lucide React**; ukuran 16, 20, atau 24 px; stroke 2.
- Ikon dekoratif `aria-hidden="true"`; ikon berdiri sendiri wajib punya label.
- Jangan mencampur Material Icons atau emoji sebagai ikon UI.

## 10. Fotografi

| Pemakaian | Rasio | Ukuran target |
| --- | --- | --- |
| Kartu resep | 4:3 | 800×600 WebP ≤ 120 KB |
| Hero/detail | 4:3 atau 16:10 | 1200×900 WebP ≤ 250 KB |
| Tile kategori | 1:1 | 400×400 WebP ≤ 40 KB |
| Avatar | 1:1 | 200×200 WebP ≤ 20 KB |
| Latar autentikasi | 3:4 | 1200×1600 WebP ≤ 320 KB |

- `object-fit: cover`, radius mengikuti wadah.
- Teks di atas foto wajib memakai scrim gradient `--color-inverse` 45–95% agar kontras tetap AA.
- Alt text menjelaskan isi foto, bukan mengulang judul. Foto dekoratif memakai `alt=""`.
- Foto tanpa lisensi jelas hanya untuk demo internal.

## 11. Komponen inti

### Button

| Varian | Latar | Teks | Border |
| --- | --- | --- | --- |
| Primary | `--color-action` | `#FFF7E5` | tidak ada |
| Secondary | putih 70% | `--color-brown` | 1 px `--color-field-border` |
| Ghost | transparan | `--color-brown` | tidak ada |
| Danger | `--color-danger` | putih | tidak ada |

Tinggi minimal 44 px; padding 12×20 px; radius pill `999px`; weight 700. State: hover, active, focus-visible, disabled (opacity 0,55), loading (spinner + teks tetap).

### Input dan form

- Label di atas, weight 700, ukuran 14 px.
- Input tinggi 44 px, radius 12 px, border `--color-field-border`, latar putih.
- Pesan error di bawah, warna `--color-danger`, ikon 16 px.
- Fokus: outline 2 px `--color-focus`, offset 2 px.
- Helper text memakai `--color-muted`.
- Form kontak memiliki field **Topik pesan** (pilihan demo) selain nama, email, subjek, dan pesan.

### Pencarian

- `SearchField` punya tiga varian sesuai referensi:
  - `header`: input pill putih dengan ikon kiri, tanpa tombol (Enter mengirim).
  - `hero`: panel putih radius 24 px, border 2 px, ikon kiri, dan tombol primary radius 12 px berlabel "Cari".
  - `default`: input radius 12 px berlatar beige dengan ikon kiri dan tombol kecil berlabel "Cari" di kanan.
- Semua varian memakai label tersembunyi, `role="search"`, dan fokus terlihat.

### Kartu resep

- Latar putih, border 1 px, radius 16 px, overflow hidden, bayangan `--shadow-sm`.
- Gambar 4:3 dengan badge kategori di kiri bawah dan tombol simpan ikon bookmark di kanan atas.
- Metadata: waktu total, porsi, dan rating agregat dari API (bintang, satu desimal, jumlah penilaian).
- Judul maksimal 2 baris; ringkasan 2 baris; footer berisi tingkat kesulitan dan tautan "Lihat resep".
- Tombol simpan berada di luar tautan judul (tidak bersarang) dan memakai `aria-pressed`.
- Tamu diarahkan ke `/masuk` dengan `returnTo`; pengguna masuk melihat toast sukses.
- Rating tampil sebagai agregat nyata dan memiliki input bintang untuk pengguna aktif; tidak ada jumlah viewer atau badge palsu.

### Navigasi

- Header cream transparan, wordmark `logo.png` di kiri, tautan tengah berbentuk pill, aksi kanan.
- Tautan aktif memakai `aria-current="page"` dan latar `--color-surface-strong` berbentuk pill.
- Mobile: tombol menu 44×44, panel full-height, fokus terperangkap, Esc menutup.
- Footer empat kolom memakai route nyata; tanpa ikon sosial sampai ada URL resmi.

### Tabel admin

- Header beige, teks brown 700, baris 48 px, border bawah tipis.
- Aksi berupa tombol ikon + label tooltip; tidak hanya ikon.
- Di mobile, tabel berubah menjadi daftar kartu, bukan scroll horizontal tanpa petunjuk.

## 12. Tema admin

- Sidebar putih dengan border kanan; teks brown dan item aktif pill `bg-surface-strong`.
- Konten cream; panel putih radius 24 px, kartu statistik radius 16 px dengan border dan `--shadow-sm`.
- Toolbar admin memakai pola panel yang sama dengan toolbar publik, termasuk tombol pill.
- Fokus memakai outline brown 2 px seperti permukaan publik.
- Lebar sidebar 256 px; di <1024 menjadi drawer.

## 13. Aksesibilitas

- Setiap input punya `<label>`; placeholder bukan pengganti label.
- Urutan heading logis: satu `h1` per halaman.
- Fokus tidak boleh hilang; jangan `outline: none` tanpa pengganti.
- Target sentuh minimal 44×44 px.
- Error form diumumkan lewat `aria-live` dan terhubung `aria-describedby`.
- Dialog memakai `role="dialog"`, `aria-modal`, fokus awal, dan mengembalikan fokus saat ditutup.
- Gambar dekoratif `alt=""`; gambar konten punya alt deskriptif.
- Uji dengan keyboard dan pembaca layar pada alur login, pencarian, dan form.

## 14. Suara dan nada

Hangat, langsung, tidak berlebihan. Seperti tuan rumah yang membantu, bukan brand yang berteriak.

| Kebutuhan | Contoh |
| --- | --- |
| Judul hero | "Resep rumahan, dari dapur kami ke dapur kamu" |
| Empty state | "Belum ada resep yang cocok. Coba kata kunci lain." |
| Error | "Email atau password belum cocok. Coba lagi." |
| Sukses | "Resep tersimpan." |
| CTA | "Cari resep", "Bagikan resep", "Simpan resep" |

Hindari: "Solusi kuliner terbaik", "Ribuan resep terverifikasi" tanpa data, tanda seru berlebihan, dan istilah teknis di UI.

## 15. Do / Don't

| Do | Don't |
| --- | --- |
| Gunakan foto asli dan alt yang jelas | Memakai ilustrasi AI atau stok tanpa izin |
| Satu CTA utama per section | Menumpuk tiga tombol bersaing |
| Kontras terukur | Terracotta untuk teks kecil |
| Grid dan spacing konsisten | Nilai acak per halaman |
| Empty state yang membantu | Halaman kosong tanpa penjelasan |
| Animasi halus | Efek parallax/shader berlebihan |

## 16. Integrasi Tailwind

- Token didefinisikan sekali di `src/styles/theme.css` melalui `@theme`.
- Utility yang dipakai: `bg-bg`, `bg-surface`, `text-ink`, `text-muted`, `bg-action`, `border-border`, `rounded-full` (tombol), `rounded-lg` (kartu), `rounded-xl` (panel), `shadow-sm`.
- Utility `eyebrow-chip` dipakai untuk label kecil di atas judul halaman dan section.
- Dilarang menulis hex langsung di komponen; pengecualian hanya token dan scrim.
- Kelas dinamis disusun dengan `clsx` + `tailwind-merge` (satu helper `cn()`).
- Dark mode tidak diaktifkan di Phase 1.
