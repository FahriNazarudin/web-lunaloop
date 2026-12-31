# LunaLoop API Documentation

Base URL lokal: `http://localhost:4000`

## Models

### User

```md
- id: UUID PostgreSQL, primary key, dibuat otomatis
- name: string, wajib, maksimal 100 karakter
- email: string, wajib, unik, maksimal 254 karakter
- password: string, wajib, disimpan sebagai hash bcrypt
- role: enum user atau admin, default user
- createdAt: datetime, default waktu pembuatan
```

### Product

```md
- id: UUID PostgreSQL, primary key, dibuat otomatis
- name: string, wajib, maksimal 120 karakter
- price: integer, harga mulai dalam rupiah
- variantPrices: harga rupiah untuk Non-Thermal, Tennis, dan Thermal. Produk lama memakai `price` untuk semua variasi.
- description: string, wajib, maksimal 2.000 karakter
- categoryId: UUID PostgreSQL opsional untuk menyimpan relasi produk lama
- images: relasi ke 1–8 ProductImage, masing-masing menyimpan nama file, data WebP, dan posisi
- status: enum active atau inactive, default active
- createdAt: datetime, default waktu pembuatan
```

### Category

```md
- id: UUID PostgreSQL, primary key, dibuat otomatis
- name: string, wajib, unik, maksimal 100 karakter
```

### CartItem

```md
- id: UUID PostgreSQL, primary key, dibuat otomatis
- userId: foreign key ke User.id
- productId: foreign key ke Product.id
- categoryId: foreign key ke Category.id, menandai variasi yang dipilih saat memasukkan produk
- quantity: integer dari 1 sampai 2147483647
- createdAt: datetime, default waktu pembuatan
```

### RefreshToken

```md
- tokenHash: string, primary key
- userId: UUID PostgreSQL, foreign key ke User.id
- expiresAt: datetime, batas mutlak 7 hari
- idleExpiresAt: datetime, batas 30 menit sejak penerbitan atau refresh terakhir
```

### PasswordReset

```md
- tokenHash: string, primary key
- userId: UUID PostgreSQL, foreign key unik ke User.id
- expiresAt: datetime, wajib
```

## Relationship

- **User → RefreshToken (one-to-many)**. Satu pengguna dapat memiliki beberapa refresh token.
- **User → PasswordReset (one-to-one)**. Satu pengguna dapat memiliki paling banyak satu token reset.
- **Category → Product (one-to-many)**. Relasi opsional untuk data produk lama.
- **User, Product, Category → CartItem (one-to-many)**. Satu item per kombinasi pengguna, produk, dan kategori pilihan. Penghapusan salah satu data yang dirujuk ikut menghapus item keranjang yang terkait.
- **User → Order → OrderItem**. Satu pengguna memiliki banyak pesanan. Setiap pesanan menyimpan item, kategori, harga satuan, jumlah, total rupiah, dan alamat penerima saat checkout.

## Endpoints

API mengirim UUID sebagai string JSON. Gunakan UUID dari respons katalog untuk tautan detail dan gambar produk.

Endpoint publik

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh` (memerlukan cookie refresh)
- `POST /api/auth/logout` (cookie refresh opsional)
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/categories`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/payments/midtrans/webhook` (memerlukan tanda tangan Midtrans)

Endpoint dengan autentikasi

- `GET /api/auth/me`
- `PATCH /api/auth/me`
- `GET /api/carts`
- `GET /api/carts/:id`
- `POST /api/carts`
- `PUT /api/carts/:id`
- `DELETE /api/carts/:id`
- `POST /api/orders/checkout`
- `GET /api/orders`
- `GET /api/orders/:id`
- `POST /api/orders/:id/payment-status`

Endpoint dengan autentikasi dan otorisasi admin

- `GET /api/admin/dashboard`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `GET /api/admin/users/:id`
- `PATCH /api/admin/users/:id`
- `DELETE /api/admin/users/:id`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:id/shipping`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `PATCH /api/products/:id/reactivate`

## Admin

Semua endpoint admin membutuhkan access token milik akun dengan peran `admin`.

| Endpoint                             | Respons                                                                                                                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/admin/dashboard`           | `200` dengan `customerCount`, `productCount`, `activeProductCount`, `orderCount`, `pendingOrderCount`, dan hingga 4 baris per daftar `recentProducts`, `recentOrders`, serta `recentCustomers`. Pelanggan mencakup peran `user`. |
| `GET /api/admin/users?page=1`        | `200` dengan `{ users, hasMore }`, hingga 50 akun per halaman. Setiap akun berisi `id`, `name`, `email`, dan `role`. Tambahkan `role=user` untuk pelanggan atau `role=admin` untuk admin.     |
| `POST /api/admin/users`              | `201` dengan detail akun pelanggan dan header `Location`. Kirim `name`, `email`, `password`, serta `phone` dan `address` jika tersedia.                                                       |
| `GET /api/admin/users/:id`           | `200` dengan detail akun, termasuk `phone`, `address`, dan `createdAt`.                                                                                                                       |
| `PATCH /api/admin/users/:id`         | `200` dengan detail akun pelanggan setelah perubahan. Kirim salah satu atau beberapa dari `name`, `email`, `phone`, atau `address`. Gunakan `null` untuk mengosongkan `phone` atau `address`. |
| `DELETE /api/admin/users/:id`        | `204` saat akun pelanggan dihapus. Respons `409` jika pelanggan memiliki riwayat pesanan.                                                                                                     |
| `PUT /api/products/:id`              | `200` dengan detail terbaru. Kirim `name`, `description`, dan `variantPrices`. Tambahkan file lewat multipart `images` dan kirim ID foto yang dihapus lewat array `removeImageIds`. |
| `DELETE /api/products/:id`           | `204`. Ubah status menjadi `inactive`.                                                                                                                                                        |
| `PATCH /api/products/:id/reactivate` | `204`. Ubah status menjadi `active`.                                                                                                                                                          |

Admin memakai endpoint daftar dan detail yang sama dengan akun biasa. Bearer token yang valid memberi akses baca ke produk `inactive` jika akun memiliki peran `admin`. Produk `inactive` tidak dapat ditambahkan ke keranjang.

`GET /api/admin/users` menerima `keyword` opsional hingga 120 karakter untuk mencari nama atau email tanpa membedakan huruf besar dan kecil.

## Authentication

Login dan pendaftaran mengembalikan JWT access token dengan masa berlaku 15 menit serta cookie `lunaloop_refresh` yang berlaku 7 hari. Cookie memakai atribut `HttpOnly`, `SameSite=Lax`, dan `Path=/api/auth`, serta `Secure` di produksi. Frontend menyimpan access token di `localStorage` dan mengirimkannya sebagai `Authorization: Bearer <accessToken>` pada endpoint yang dilindungi.

Endpoint yang memakai autentikasi Bearer mengembalikan `401` dengan header `WWW-Authenticate: Bearer` jika token tidak dikirim, atau `WWW-Authenticate: Bearer error="invalid_token"` jika token ditolak. Jika akun berhasil diautentikasi tetapi perannya tidak memenuhi syarat endpoint admin, responsnya `403`. Respons error memakai JSON `{ "message": "..." }`.

Panggil `POST /api/auth/refresh` dengan cookie refresh untuk memperoleh access token baru. Setiap refresh yang berhasil memperpanjang batas tidak aktif selama 30 menit (`refreshIdleSeconds`) tanpa mengubah batas 7 hari. Frontend menunda refresh saat tab tersembunyi dan meminta login ulang jika batas tidak aktif terlewati. Logout membatalkan refresh token di perangkat tersebut. Reset kata sandi membatalkan semua refresh token akun. Access token yang sudah diterbitkan berlaku sampai waktu kedaluwarsanya.

`GET /api/auth/me` menyertakan `phone` dan `address`. Nilainya `null` untuk profil yang belum lengkap. `PATCH /api/auth/me` menerima `{ phone, address }` dan mengembalikan profil akun yang sudah diperbarui.

## Checkout, pembayaran, dan pengiriman

| Endpoint                               | Request dan respons                                                                                                                                                                                                                                                                                            |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/orders/checkout`            | Kirim `{ itemIds: [...] }` berisi ID item keranjang yang dipilih. Backend membaca profil pengiriman, menghitung total, membuat sesi Snap, lalu menyimpan pesanan dan menghapus item terpilih dari keranjang. Respons `201` berisi `{ id, redirectUrl }`. Tanpa body, endpoint memproses seluruh isi keranjang. |
| `GET /api/orders?page=1`               | Respons `200` berisi `{ orders, hasMore }` dengan maksimal 20 pesanan milik akun per halaman.                                                                                                                                                                                                                  |
| `GET /api/orders/:id`                  | Respons `200` berisi detail, item, status, serta `redirectUrl` jika pembayaran dapat dilanjutkan. Pesanan milik akun lain mengembalikan `404`.                                                                                                                                                                 |
| `POST /api/orders/:id/payment-status`  | Tanpa body. Backend meminta status dari Midtrans dan mengembalikan detail terbaru milik akun.                                                                                                                                                                                                                  |
| `POST /api/payments/midtrans/webhook`  | Webhook bertanda tangan SHA-512. Backend mengambil status resmi lewat Get Status API dan mencocokkan ID pesanan, mata uang bila tersedia, serta total sebelum menyimpan. Respons `200` mengakui notifikasi, `401` menolak tanda tangan, dan `503` menandakan verifikasi ke Midtrans perlu dicoba ulang.        |
| `GET /api/admin/orders?page=1`         | Respons `200` berisi `{ orders, hasMore }` dengan rincian item dan alamat pesanan.                                                                                                                                                                                                                             |
| `PATCH /api/admin/orders/:id/shipping` | Kirim `{ shippingStatus: "shipped" }` atau `{ shippingStatus: "delivered" }`. Respons `204` jika berhasil atau status sudah sama, dan `409` jika urutan atau syarat pembayaran belum terpenuhi.                                                                                                                |

`paymentStatus` dimulai dari `pending`. Respons Midtrans `settlement` yang berhasil atau `capture` yang disetujui fraud detection mengubah status ke `paid`. Status lain yang dicatat adalah `denied`, `cancelled`, `expired`, `refunded`, dan `partially_refunded`. Selama Midtrans belum memiliki transaksi untuk sesi Snap, status pembayaran tetap seperti yang terakhir tersimpan.

Daftar dan detail pesanan pelanggan menyertakan `items`. Setiap item menyimpan nama, kategori, harga, dan jumlah saat checkout serta menyertakan `imageUri` berupa thumbnail katalog saat ini. Nilainya `null` jika foto produk sudah tidak tersedia.

`shippingStatus` dimulai dari `null` dan menjadi `processing` setelah pembayaran terkonfirmasi. Saat admin memilih `shipped`, server mengecek ulang pembayaran ke Midtrans. Admin dapat menandai pengiriman yang sudah berjalan sebagai `delivered`.

## 1. POST /api/auth/register

Mendaftarkan akun dengan peran `user` dan memulai sesi.

Request

- headers: `Content-Type: application/json`
- body:

```json
{
  "name": "Ayu Pratama",
  "email": "ayu@example.com",
  "password": "contoh-sandi-aman"
}
```

Nama maksimal 100 karakter setelah spasi tepi dipangkas. Email harus valid dan unik. Kata sandi minimal 8 unit kode UTF-16 dan maksimal 72 byte UTF-8.

Response (201 - Created)

- headers: `Set-Cookie` berisi cookie refresh baru dan `Cache-Control: no-store`

```json
{
  "user": {
    "id": "786f0e2e-0a9e-4dbb-8a97-28a1b71ac983",
    "name": "Ayu Pratama",
    "email": "ayu@example.com",
    "role": "user"
  },
  "accessToken": "<JWT>",
  "expiresIn": 900,
  "refreshIdleSeconds": 1800
}
```

Response (400 - Bad Request)

```json
{
  "message": "Isi nama dan email yang valid, serta kata sandi minimal 8 karakter dan maksimal 72 byte."
}
```

Response (409 - Conflict)

```json
{
  "message": "Email ini sudah terdaftar."
}
```

## 2. POST /api/auth/login

Request

- headers: `Content-Type: application/json`
- body:

```json
{
  "email": "ayu@example.com",
  "password": "contoh-sandi-aman"
}
```

Response (200 - OK)

- headers: `Set-Cookie` berisi cookie refresh baru dan `Cache-Control: no-store`

```json
{
  "user": {
    "id": "786f0e2e-0a9e-4dbb-8a97-28a1b71ac983",
    "name": "Ayu Pratama",
    "email": "ayu@example.com",
    "role": "user"
  },
  "accessToken": "<JWT>",
  "expiresIn": 900,
  "refreshIdleSeconds": 1800
}
```

Nilai `role` adalah `user` atau `admin`.

Response (400 - Bad Request)

```json
{
  "message": "Isi email dan kata sandi yang valid."
}
```

Response (401 - Unauthorized)

```json
{
  "message": "Email atau kata sandi keliru."
}
```

## 3. GET /api/auth/me

Mengambil profil pengguna dari access token.

Request

- headers:

```json
{
  "Authorization": "Bearer <accessToken>"
}
```

Response (200 - OK)

- headers: `Cache-Control: no-store`

```json
{
  "id": "786f0e2e-0a9e-4dbb-8a97-28a1b71ac983",
  "name": "Ayu Pratama",
  "email": "ayu@example.com",
  "role": "user"
}
```

Lihat [Global Error](#global-error) untuk respons sesi tidak valid.

## 4. POST /api/auth/logout

Membatalkan refresh token yang terkait dengan cookie dan membersihkan cookie browser.

Request

- headers (opsional):

```json
{
  "Cookie": "lunaloop_refresh=<nilai-cookie>"
}
```

Response (204 - No Content)

- headers: `Set-Cookie` untuk menghapus cookie refresh dan `Cache-Control: no-store`
- body kosong

## POST /api/auth/refresh

Kirim cookie `lunaloop_refresh` tanpa body. Respons `200` berisi `user`, `accessToken`, `expiresIn`, dan `refreshIdleSeconds` dengan format yang sama seperti login. Respons `401` meminta pengguna masuk kembali jika refresh token hilang, tidak valid, atau kedaluwarsa.

## 5. POST /api/auth/forgot-password

Meminta tautan reset yang berlaku 30 menit untuk akun terdaftar. Permintaan baru menggantikan token sebelumnya. Semua alamat email yang valid menerima respons yang sama.

Request

- headers: `Content-Type: application/json`
- body:

```json
{
  "email": "ayu@example.com"
}
```

Response (200 - OK)

- headers: `Cache-Control: no-store`

```json
{
  "message": "Jika email terdaftar, tautan untuk mengganti kata sandi akan dikirim."
}
```

Response (400 - Bad Request)

```json
{
  "message": "Masukkan email yang valid."
}
```

## 6. POST /api/auth/reset-password

Mengganti kata sandi dengan token sekali pakai. Reset yang berhasil membatalkan seluruh sesi akun.

Request

- headers: `Content-Type: application/json`
- body:

```json
{
  "token": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "password": "contoh-sandi-baru"
}
```

Ambil `token` dari parameter tautan reset. Nilainya terdiri dari 64 digit heksadesimal huruf kecil. Kata sandi mengikuti aturan pendaftaran.

Response (200 - OK)

- headers: `Set-Cookie` untuk menghapus cookie refresh dan `Cache-Control: no-store`

```json
{
  "message": "Kata sandi berhasil diganti. Silakan masuk kembali."
}
```

Response (400 - Bad Request) untuk input tidak valid

```json
{
  "message": "Periksa kembali tautan dan kata sandi baru."
}
```

Response (400 - Bad Request) untuk token yang tidak berlaku

```json
{
  "message": "Tautan sudah kedaluwarsa atau telah digunakan."
}
```

## 7. GET /api/products

Mengambil daftar produk. Secara bawaan, setiap halaman memuat hingga 12 produk, diurutkan dari yang terbaru.

Request

- query (opsional):

```json
{
  "page": 1,
  "page_size": 12,
  "sort_by": "created_at",
  "sort_order": "desc",
  "keyword": "cangkir",
  "is_active": true
}
```

- `page` adalah bilangan bulat 1–1000 dengan nilai bawaan 1.
- `page_size` adalah bilangan bulat 1–100 dengan nilai bawaan 12.
- `sort_by` menerima `created_at`, `name`, atau `price`. `sort_order` menerima `asc` atau `desc`.
- `keyword` mencari sebagian nama tanpa membedakan huruf besar dan kecil. Server memangkas spasi tepi dan memakai maksimal 120 karakter pertama. Tautan lama dengan `q` tetap didukung.
- `is_active` menerima `true` untuk produk aktif atau `false` untuk produk inactive. Permintaan admin tanpa filter ini mencakup kedua status. Akun biasa dan pengunjung hanya dapat membaca produk aktif, sehingga filter `false` menghasilkan daftar kosong.

Response (200 - OK)

```json
{
  "products": [
    {
      "id": "3cfa7f8b-26db-4c68-a55f-7c581dc0b33f",
      "name": "Cangkir stoneware",
      "price": 89000,
      "description": "Cangkir keramik warna krem.",
      "createdAt": "2026-12-02T03:00:00.000Z",
      "status": "active"
    }
  ],
  "hasMore": false
}
```

`hasMore` menandai halaman berikutnya dalam rentang yang didukung. Hasil kosong mengembalikan `products: []`.

Response (400 - Bad Request)

```json
{
  "message": "Nomor halaman tidak valid."
}
```

## Daftar kategori

`GET /api/categories` mengembalikan Non-Thermal, Tennis, dan Thermal, diurutkan berdasarkan nama.

```json
{
  "categories": [
    {
      "id": "9c05936b-77f9-4a89-989c-61f18fa8eaf4",
      "name": "Non-Thermal"
    }
  ]
}
```

## 8. GET /api/products/:id

Akses ke produk `inactive` memerlukan akun admin.

Request

- params:

```json
{
  "id": "3cfa7f8b-26db-4c68-a55f-7c581dc0b33f"
}
```

Response (200 - OK)

```json
{
  "id": "3cfa7f8b-26db-4c68-a55f-7c581dc0b33f",
  "name": "Cangkir stoneware",
  "price": 89000,
  "description": "Cangkir keramik warna krem.",
  "createdAt": "2026-12-02T03:00:00.000Z",
  "status": "active"
}
```

Response (404 - Not Found)

```json
{
  "message": "Produk tidak ditemukan."
}
```

Respons daftar dan detail produk memuat `imageUri` untuk foto pertama. Respons detail juga memuat `images` dalam urutan galeri. Setiap foto berisi `id`, `name`, dan `imageUri` berupa data URI WebP.

### POST /api/products/bulk

Admin mengirim multipart dengan field teks `products` berisi array JSON. Setiap baris wajib memiliki `name`, `description`, dan `variantPrices` sesuai aturan produk tunggal. Sertakan `id` untuk memperbarui produk tanpa mengubah status atau foto. Tanpa `id`, produk baru dibuat aktif dan foto opsional. Jika ada foto, `photoIndex` menunjuk indeks berbasis nol dalam daftar file `images` (maksimal 8 file per unggahan). Semua perubahan disimpan dalam satu transaksi. Respons sukses berisi `{"count": 2}` untuk dua produk.

## 10. POST /api/products

Menerbitkan produk dengan sesi akun `admin`.

Request

- headers:

```json
{
  "Authorization": "Bearer <accessToken-admin>",
  "Content-Type": "multipart/form-data; boundary=<boundary>"
}
```

- body (form-data):

| Field         | Tipe | Contoh                        | Aturan                                                             |
| ------------- | ---- | ----------------------------- | ------------------------------------------------------------------ |
| `name`        | Text | `Cangkir stoneware`           | Wajib, maksimal 120 karakter setelah spasi tepi dipangkas.         |
| `variantPrices` | Text | `{"Non-Thermal":79000,"Tennis":89000,"Thermal":99000}` | Objek JSON. Setiap harga berupa bilangan bulat antara Rp1 dan Rp2.000.000.000. |
| `description` | Text | `Cangkir keramik warna krem.` | Wajib, maksimal 2.000 karakter setelah spasi tepi dipangkas.       |
| `images`      | File | `depan.webp`, `samping.webp`  | Ulangi field untuk 1–8 file JPG, PNG, atau WebP, maksimal 5 MiB dan 25 megapiksel per file. |

Pada edit melalui multipart, kirim `removeImageIds` sebagai teks yang memuat array JSON. Edit tanpa unggahan baru juga menerima body JSON. API tetap menerima `price` dan satu file `image` untuk klien lama. Pada produk yang sudah memiliki harga per variasi, kirim `variantPrices` untuk mengubah harga. Unggahan `image` dari klien lama mengganti foto pertama.

Response (201 - Created)

- Header `Location` berisi `/api/products/<id>`.

```json
{
  "id": "3cfa7f8b-26db-4c68-a55f-7c581dc0b33f",
  "name": "Cangkir stoneware",
  "price": 79000,
  "variantPrices": { "Non-Thermal": 79000, "Tennis": 89000, "Thermal": 99000 },
  "description": "Cangkir keramik warna krem.",
  "createdAt": "2026-12-02T03:00:00.000Z",
  "status": "active"
}
```

`id` dibuat server. `price` adalah harga terendah dari variasi yang tersedia. `createdAt` adalah tanggal dan waktu ISO 8601 dalam UTC. Respons juga memuat galeri `images` dan foto pertama sebagai `imageUri`.

Response (400 - Bad Request) untuk data produk tidak valid

```json
{
  "message": "Isi nama, harga rupiah, deskripsi, dan gambar produk."
}
```

Response (400 - Bad Request) untuk gambar yang gagal diproses

```json
{
  "message": "Gunakan gambar JPG, PNG, atau WebP hingga 5 MB dan 25 megapiksel."
}
```

Response (400 - Bad Request) jika unggahan melanggar batas jumlah file atau field

```json
{
  "message": "Unggah maksimal 8 gambar dan isi data produk dengan benar."
}
```

Response (403 - Forbidden) untuk sesi tanpa peran admin

```json
{
  "message": "Halaman ini hanya untuk admin."
}
```

Response (413 - Payload Too Large) untuk file terlalu besar

```json
{
  "message": "Ukuran gambar maksimal 5 MB."
}
```

Lihat [Global Error](#global-error) untuk respons sesi tidak valid.

## 11. CRUD /api/carts

Semua endpoint keranjang memerlukan access token. Server mengambil pemilik keranjang dari token dan menghitung harga berdasarkan variasi yang dipilih. Checkout memakai harga variasi terbaru dan menyimpannya di rincian pesanan.

| Method | Path             | Body JSON                                                          | Respons                                                                             |
| ------ | ---------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| GET    | `/api/carts`     | —                                                                  | `200` dengan `{ "items": [...] }`                                                   |
| GET    | `/api/carts/:id` | —                                                                  | `200` dengan item                                                                   |
| POST   | `/api/carts`     | `{ "productId": "<UUID>", "categoryId": "<UUID>", "quantity": 2 }` | `200` dengan item. Jumlah ditambahkan jika kombinasi produk dan kategori sudah ada. |
| PUT    | `/api/carts/:id` | `{ "quantity": 3 }`                                                | `200` dengan item setelah jumlah diganti.                                           |
| DELETE | `/api/carts/:id` | —                                                                  | `204` tanpa body                                                                    |

Objek item berisi `id`, `productId`, `categoryId`, `quantity`, `name`, `price`, `imageUri`, dan `categoryName`. Parameter `:id` memakai ID item keranjang.

`400` menunjukkan input tidak valid dan `401` menunjukkan sesi tidak tersedia. `404` berlaku jika produk, kategori, atau item tidak ditemukan, termasuk saat item milik akun lain. `409` berlaku jika penambahan melampaui batas jumlah.

## Global Error

Response (400 - Bad Request) untuk format request yang tidak valid

```json
{
  "message": "Format atau ukuran permintaan tidak valid."
}
```

Response (401 - Unauthorized) untuk sesi yang hilang, tidak valid, atau kedaluwarsa

```json
{
  "message": "Silakan masuk terlebih dahulu."
}
```

Response (403 - Forbidden) jika header `Origin` pada request `POST` berbeda dari origin `APP_URL`

```json
{
  "message": "Asal permintaan tidak diizinkan."
}
```

Response (404 - Not Found) untuk alamat API yang tidak terdaftar

```json
{
  "message": "Alamat API tidak ditemukan."
}
```

Response (413 - Payload Too Large) untuk body JSON melebihi 16 KiB

```json
{
  "message": "Format atau ukuran permintaan tidak valid."
}
```

Response (429 - Too Many Requests)

Register, login, forgot password, dan reset password berbagi batas 25 permintaan per IP dalam 15 menit. Header `Retry-After` berisi waktu tunggu dalam detik.

```json
{
  "message": "Terlalu banyak percobaan. Coba lagi dalam beberapa menit."
}
```

Response (500 - Internal Server Error)

```json
{
  "message": "Server mengalami gangguan. Silakan coba lagi."
}
```
