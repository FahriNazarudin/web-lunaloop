const english = new Map([
  [
    "Kata sandi berhasil diganti. Silakan masuk kembali.",
    "Your password has been updated. Please sign in again.",
  ],
  ["Selamat datang", "Welcome"],
  ["Masuk ke akun LunaLoop kamu.", "Sign in to your LunaLoop account."],
  ["Daftar dengan nama dan email kamu.", "Sign up with your name and email."],
  ["Kata sandi akunmu", "Your password"],
  ["Masuk", "Sign in"],
  ["Buat akun", "Create an account"],
  ["Daftar", "Sign up"],
  ["Nama depan", "First name"],
  ["Nama belakang", "Last name"],
  ["Alamat email", "Email address"],
  ["Kata sandi", "Password"],
  ["Minimal 8 karakter", "At least 8 characters"],
  ["Belum punya akun?", "New to LunaLoop?"],
  ["Sudah punya akun?", "Already have an account?"],
  ["Memproses…", "Please wait…"],
  ["Lupa kata sandi?", "Forgot your password?"],
  [
    "Masukkan email akunmu untuk menerima tautan atur ulang kata sandi.",
    "Enter your email address to receive a password reset link.",
  ],
  ["Kirim tautan", "Send reset link"],
  ["Kata sandi baru", "New password"],
  ["Pilih kata sandi dengan minimal 8 karakter.", "Use at least 8 characters."],
  ["Ulangi kata sandi", "Confirm password"],
  ["Simpan kata sandi", "Save password"],
  ["Kembali ke halaman masuk", "Back to sign in"],
  ["Minta tautan baru", "Request a new link"],
  [
    "Tautan atur ulang kata sandi tidak valid.",
    "This password reset link is invalid.",
  ],
  ["Konfirmasi kata sandi belum cocok.", "Passwords do not match."],
  ["Masukkan nama depan.", "Enter your first name."],
  ["Masukkan nama belakang.", "Enter your last name."],
  [
    "Nama lengkap maksimal 100 karakter.",
    "Your full name must be 100 characters or fewer.",
  ],
  [
    "Gunakan huruf, spasi, titik, apostrof, atau tanda hubung.",
    "Use letters, spaces, periods, apostrophes or hyphens.",
  ],
  ["Masukkan alamat email yang valid.", "Enter a valid email address."],
  ["Email terlalu panjang.", "Email address is too long."],
  [
    "Nama pengguna email maksimal 64 karakter.",
    "Use at most 64 characters before the @ sign.",
  ],
  ["Masukkan kata sandi.", "Enter your password."],
  ["Kata sandi minimal 8 karakter.", "Use at least 8 characters."],
  ["Kata sandi maksimal 72 byte.", "Your password must be 72 bytes or fewer."],
  ["Email ini sudah terdaftar.", "This email address is already registered."],
  [
    "Terlalu banyak percobaan. Coba lagi dalam beberapa menit.",
    "Too many attempts. Try again in a few minutes.",
  ],
  [
    "Server mengalami gangguan. Silakan coba lagi.",
    "Something went wrong. Please try again.",
  ],
  ["Isi email dan kata sandi yang valid.", "Enter a valid email and password."],
  ["Masukkan email yang valid.", "Enter a valid email address."],
  [
    "Periksa kembali tautan dan kata sandi baru.",
    "Check your reset link and new password.",
  ],
  [
    "Isi nama dan email yang valid, serta kata sandi minimal 8 karakter dan maksimal 72 byte.",
    "Enter a valid name and email, and a password of at least 8 characters and no more than 72 bytes.",
  ],
  ["Email atau kata sandi keliru.", "Incorrect email or password."],
  [
    "Layanan sedang tidak tersedia. Coba lagi sebentar.",
    "Service unavailable. Please try again shortly.",
  ],
  [
    "Jika email terdaftar, tautan untuk mengganti kata sandi akan dikirim.",
    "If this email is registered, we’ll send a password reset link.",
  ],
  [
    "Tautan sudah kedaluwarsa atau telah digunakan.",
    "This link has expired or has already been used.",
  ],
]);

export function authText(language, text) {
  return language === "en" ? (english.get(text) ?? text) : text;
}
