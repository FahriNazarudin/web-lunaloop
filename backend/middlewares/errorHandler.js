import multer from "multer";

const errorResponses = {
  CartItemNotFound: [404, "Item keranjang tidak ditemukan."],
  InvalidCartItem: [
    400,
    "Pilih produk dan kategori, lalu isi jumlah yang valid.",
  ],
  ProductOrCategoryNotFound: [404, "Produk atau kategori tidak ditemukan."],
  CartQuantityLimit: [409, "Jumlah produk melebihi batas keranjang."],
  InvalidCartQuantity: [400, "Jumlah produk tidak valid."],
  InvalidPage: [400, "Nomor halaman tidak valid."],
  InvalidPageSize: [400, "Ukuran halaman tidak valid."],
  InvalidProductFilter: [400, "Filter produk tidak valid."],
  ProductNotFound: [404, "Produk tidak ditemukan."],
  InvalidProductDetails: [400, "Isi nama, harga rupiah, dan deskripsi produk."],
  InvalidNewProductDetails: [
    400,
    "Isi nama, harga rupiah, deskripsi, dan gambar produk.",
  ],
  InvalidProductImage: [
    400,
    "Gunakan gambar JPG, PNG, atau WebP hingga 5 MB dan 25 megapiksel.",
  ],
  InvalidProductImages: [400, "Simpan antara 1 dan 8 foto per produk."],
  InvalidVariantPrices: [
    400,
    "Isi harga rupiah untuk Non-Thermal, Tennis, dan Thermal.",
  ],
  InvalidRegistration: [
    400,
    "Isi nama dan email yang valid, serta kata sandi minimal 8 karakter dan maksimal 72 byte.",
  ],
  EmailAlreadyRegistered: [409, "Email ini sudah terdaftar."],
  InvalidUserFilter: [400, "Filter pengguna tidak valid."],
  InvalidUserDetails: [400, "Periksa kembali data pelanggan yang diisi."],
  UserNotFound: [404, "Pengguna tidak ditemukan."],
  UserHasOrders: [409, "Pelanggan masih memiliki riwayat pesanan."],
  InvalidLogin: [400, "Isi email dan kata sandi yang valid."],
  InvalidCredentials: [401, "Email atau kata sandi keliru."],
  SignInAgain: [401, "Silakan masuk kembali."],
  InvalidResetEmail: [400, "Masukkan email yang valid."],
  InvalidPasswordReset: [400, "Periksa kembali tautan dan kata sandi baru."],
  UnavailableResetLink: [400, "Tautan sudah kedaluwarsa atau telah digunakan."],
  InvalidProfileName: [400, "Isi nama lengkap maksimal 100 karakter."],
  IncorrectPassword: [400, "Kata sandi saat ini salah.", "currentPassword"],
  InvalidNewPassword: [
    400,
    "Gunakan kata sandi baru minimal 8 karakter dan maksimal 72 byte.",
  ],
  InvalidShippingProfile: [
    400,
    "Isi nomor telepon dan alamat pengiriman yang valid.",
  ],
  OrderNotFound: [404, "Pesanan tidak ditemukan."],
  InvalidMidtransSignature: [401, "Tanda tangan Midtrans tidak valid."],
  InvalidMidtransTransactionId: [400, "ID transaksi Midtrans tidak valid."],
  InvalidShippingStatus: [400, "Status pengiriman tidak valid."],
  InvalidCheckoutSelection: [
    400,
    "Pilih item keranjang yang valid untuk dibayar.",
  ],
  ShippingUnavailable: [503, "Tarif pengiriman gagal dimuat. Coba lagi."],
  CheckoutConflict: [409],
  ShippingConflict: [409],
  AuthenticationRequired: [401, "Silakan masuk terlebih dahulu."],
  CustomerRequired: [403, "Fitur ini hanya untuk pelanggan."],
  AdminRequired: [403, "Halaman ini hanya untuk admin."],
  PaymentUnavailable: [
    503,
    "Layanan pembayaran Midtrans belum tersedia. Coba lagi sebentar.",
  ],
  RequestOriginForbidden: [403, "Asal permintaan tidak diizinkan."],
  ApiRouteNotFound: [404, "Alamat API tidak ditemukan."],
};

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  if (Object.hasOwn(errorResponses, err?.name)) {
    const [status, message = err.message, field] = errorResponses[err.name];
    return res.status(status).json({ message, field });
  }
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran gambar maksimal 5 MB."
        : "Unggah maksimal 8 gambar dan isi data produk dengan benar.";
    return res
      .status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400)
      .json({ message });
  }
  if (err?.status === 400 || err?.status === 413) {
    return res
      .status(err.status)
      .json({ message: "Format atau ukuran permintaan tidak valid." });
  }
  console.error(err);
  res
    .status(500)
    .json({ message: "Server mengalami gangguan. Silakan coba lagi." });
}
