export function authorization(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Halaman ini hanya untuk admin." });
  }
  next();
}
