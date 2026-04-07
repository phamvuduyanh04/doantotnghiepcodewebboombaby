export function adminOnly(req, res, next) {
  if (req.user?.role_id !== 2) {
    return res.status(403).json({ message: "Bạn không có quyền truy cập" });
  }
  next();
}
