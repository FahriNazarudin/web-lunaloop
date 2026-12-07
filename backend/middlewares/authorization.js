export function authorization(req, _res, next) {
  if (req.user?.role !== "admin") {
    throw { name: "AdminRequired" };
  }
  next();
}

export function requireCustomer(req, _res, next) {
  if (req.user?.role !== "user") {
    throw { name: "CustomerRequired" };
  }
  next();
}
