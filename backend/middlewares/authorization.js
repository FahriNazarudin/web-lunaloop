export function authorization(req, _res, next) {
  if (req.user?.role !== "admin") {
    throw { name: "AdminRequired" };
  }
  next();
}
