# LunaLoop

Katalog perlengkapan rumah berbahasa Indonesia. Frontend memakai React, Vite, dan React Router. Backend memakai Express, Prisma ORM, PostgreSQL, bcrypt, dan CORS. Foto produk disimpan di PostgreSQL.

## Menjalankan secara lokal

Gunakan Node.js 22.12 atau lebih baru, npm, dan PostgreSQL.

### Backend

Jalankan dari folder proyek.

```sh
cd backend
npm ci
cp -n .env.example .env
openssl rand -hex 32
```

Isi `JWT_SECRET` di `backend/.env` dengan hasil perintah OpenSSL. Untuk membuat akun lokal, isi pasangan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` untuk peran `admin`, serta `USER_EMAIL` dan `USER_PASSWORD` untuk peran `user`. Gunakan email berbeda untuk kedua akun.

Jalankan PostgreSQL lokal dan buat database `lunaloop_database` jika belum ada. Sesuaikan `DATABASE_URL` di `backend/.env` dengan pengguna, kata sandi, dan port PostgreSQL lokal.

```sh
npm run db:migrate
npm run db:seed
npm run serve
```

API berjalan pada port 4000. Seed memasukkan empat produk contoh dan membuat akun sesuai kredensial yang diisi. Saat seed dijalankan ulang, akun yang sudah ada tetap memakai kata sandi dan perannya. Pendaftaran melalui web membuat akun dengan peran `user`.

`npm run db:seed -- --reset-products` menghapus semua produk dan mengisi ulang empat produk contoh dalam satu transaksi.

### Frontend

Buka terminal lain di folder proyek.

```sh
cd frontend
npm ci
npm run dev
```

Buka [LunaLoop di localhost](http://localhost:5173). Proxy `/api` Vite mengikuti `PORT` dari `backend/.env` atau variabel lingkungan `PORT` jika diatur.

### Pembayaran Midtrans

1. Isi `MIDTRANS_SERVER_KEY` di `backend/.env` dengan Server Key dari dashboard Midtrans Sandbox dan gunakan `MIDTRANS_IS_PRODUCTION=false`. Simpan Server Key di backend.
2. Jalankan `cd backend && npm run db:migrate`, lalu restart backend.
3. Daftarkan `https://<domain-api>/api/payments/midtrans/webhook` sebagai **Payment Notification URL** di dashboard Midtrans. Untuk uji lokal yang mencakup webhook, gunakan URL HTTPS publik yang meneruskan permintaan ke backend lokal.
4. Simpan nomor telepon dan alamat di **Profil**, lalu pilih **Bayar dengan Midtrans** di keranjang. Setelah kembali dari Snap, halaman pesanan memeriksa status ke Midtrans melalui backend. Admin mengelola pengiriman di menu **Pesanan**.

`APP_URL` menentukan alamat frontend untuk kembali dari Snap. Gunakan URL HTTPS frontend saat deploy. Untuk mode produksi, ganti Server Key dengan kredensial produksi, atur `MIDTRANS_IS_PRODUCTION=true`, lalu daftarkan webhook di dashboard produksi. [Panduan Midtrans Snap](https://docs.midtrans.com/docs/snap-snap-integration-guide)

Checkout mencatat pesanan dan rincian harga dalam rupiah, lalu memindahkan item dari keranjang ke pesanan setelah Snap berhasil dibuat. Total berasal dari harga produk saat checkout. Pengiriman dicatat manual oleh admin. Pembeli dapat melanjutkan pembayaran dari riwayat selama tautan Snap masih aktif.

## Struktur backend

- `helpers/` berisi fungsi bcrypt, JWT, refresh token, dan validasi email.
- `middlewares/` menangani autentikasi, akses admin, unggahan, dan error.
- `controllers/` menangani akun, produk, dan keranjang. `routes/` menghubungkan controller dan middleware ke endpoint Express.

Access token JWT berlaku 15 menit dan disimpan di `localStorage`. Frontend memperbaruinya otomatis dengan cookie refresh HttpOnly yang berlaku 7 hari. Hash refresh token tersimpan di PostgreSQL agar logout dan penggantian kata sandi bisa membatalkan akses refresh.

Baca [API Spec LunaLoop](backend/API-SPEC.md) untuk contoh request dan response setiap endpoint. [Draf OpenAPI](backend/openapi.yaml) dapat diimpor ke Postman.

## Struktur frontend

- `src/main.jsx` memulai React. `src/App.jsx` mendaftarkan rute.
- `src/pages/` berisi halaman autentikasi, beranda, profil, dan produk, termasuk formulir admin.
- `src/components/layout/` berisi layout situs dan pemeriksaan akses halaman.
- `src/shared/` berisi formulir akun dan tampilan katalog yang dipakai ulang.
- `src/api-backend/` mengelompokkan permintaan API akun, produk, dan keranjang melalui satu instance Axios.
- `src/store/auth/` berisi reducer dan saga untuk sesi, login, pendaftaran, logout, dan reset kata sandi. Komponen membaca statusnya dengan React Redux.
- `src/store/cart/` berisi action, saga, dan reducer untuk memuat dan mengubah keranjang akun melalui API. Pengunjung perlu masuk untuk menambahkan produk.
- `src/schemas/` berisi validasi Zod untuk formulir akun dan produk. `src/utils/` berisi pemformatan harga.
- `src/index.css` menggunakan Tailwind melalui PostCSS. Ikon menggunakan Lucide React.

## Halaman

| Alamat                                   | Fungsi                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| `/`                                      | Beranda dan produk terbaru                                                                 |
| `/products` dan `/products/:id`          | Katalog, pencarian, dan detail produk                                                      |
| `/cart`                                  | Lihat keranjang, ubah jumlah, atau hapus item                                              |
| `/login` dan `/register`                 | Masuk dan daftar                                                                           |
| `/forgot-password` dan `/reset-password` | Meminta tautan dan mengganti kata sandi                                                    |
| `/profile`                               | Profil pengguna atau admin dan tombol keluar                                               |
| `/admin`                                 | Daftar produk admin dengan pencarian otomatis dan pagination                               |
| `/admin/products/new`                    | Menerbitkan produk dengan nama, harga, deskripsi, dan foto JPG, PNG, atau WebP hingga 5 MB |

## Email dan build

Pada mode pengembangan tanpa SMTP, tautan reset dicetak di terminal API dan berlaku 30 menit. Untuk mengirim ke inbox, isi `SMTP_URL` dan `MAIL_FROM` di `backend/.env` dengan kredensial SMTP dan alamat pengirim yang diizinkan penyedia.

Untuk uji lokal dengan Gmail:

1. Aktifkan Verifikasi 2 Langkah pada akun Gmail pengirim, lalu buat [App Password](https://myaccount.google.com/apppasswords) khusus LunaLoop. Salin nilainya langsung ke `backend/.env`.
2. Ganti `namaakun` dengan nama akun pengirim di kedua baris berikut. Ganti `APP_PASSWORD` dengan App Password tanpa spasi. Pertahankan `%40` untuk karakter `@` pada username di URL.

   ```dotenv
   SMTP_URL=smtps://namaakun%40gmail.com:APP_PASSWORD@smtp.gmail.com:465
   MAIL_FROM="LunaLoop <namaakun@gmail.com>"
   APP_URL=http://localhost:5173
   ```

3. Dari folder `backend`, verifikasi koneksi dan autentikasi SMTP.

   ```sh
   node --env-file=.env --input-type=module -e 'import nodemailer from "nodemailer"; await nodemailer.createTransport(process.env.SMTP_URL).verify(); console.log("SMTP siap");'
   ```

4. Restart backend, minta tautan dari [Lupa kata sandi](http://localhost:5173/forgot-password), lalu periksa inbox dan spam untuk alamat akun LunaLoop yang terdaftar dan bisa kamu akses. Buka tautannya di perangkat yang menjalankan LunaLoop.

Untuk pengguna di perangkat lain, deploy LunaLoop dan isi `APP_URL` dengan URL HTTPS publik. Di produksi, gunakan penyedia email transaksional dengan domain pengirim terverifikasi dan pasang catatan SPF, DKIM, serta DMARC sesuai petunjuk penyedia.

Jalankan `npm run build` dari folder `frontend`, lalu `npm start` dari folder `backend` untuk melayani hasil build dan API dari Express. Atur `APP_URL=http://localhost:4000` di `backend/.env` saat membuka hasil build melalui Express secara lokal.

## Uji integrasi

Migrasikan database PostgreSQL khusus pengujian, lalu jalankan `TEST_DATABASE_URL=postgresql://... npm test` dari folder `backend`. Pengujian membuat akun dan produk sementara, menggunakan penerima email pengganti, dan menghapus data yang dibuatnya saat selesai.

## Format kode

Jalankan `npm run format` dari folder `backend` atau `frontend` untuk memformat file yang didukung Prettier. Perintah backend juga menjalankan `prisma format` untuk skema database. Dari root proyek, jalankan keduanya dengan:

```sh
npm --prefix backend run format
npm --prefix frontend run format
```

## Foto katalog

ImageGen digunakan untuk membuat lima foto editorial tanpa teks. [Foto beranda](frontend/public/images/lunaloop-home.webp) menampilkan vas zaitun, ranting eukaliptus, mangkuk putih, dan kain linen di atas meja batu dengan cahaya sore. Empat [foto produk](backend/prisma/demo-images) menampilkan cangkir stoneware krem, lampu meja berkap linen, vas keramik hijau, dan bantal linen warna oat dengan latar bernuansa netral.
