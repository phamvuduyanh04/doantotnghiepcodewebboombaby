import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Chưa đăng nhập" });
  }

  const token = header.split(" ")[1];
  try {
    const secret = process.env.JWT_SECRET || "dev-boombaby-secret";
    const payload = jwt.verify(token, secret);
    req.user = { id: payload.id, email: payload.email, role_id: payload.role_id };
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: "Token không hợp lệ" });
  }
}

