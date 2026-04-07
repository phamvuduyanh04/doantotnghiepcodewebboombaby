import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

async function ensureResetTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token_hash VARCHAR(64) NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_token_hash (token_hash),
      INDEX idx_user_id (user_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
}

router.post("/register", async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
  }

  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [
      email,
    ]);
    if (existing.length) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (role_id, name, email, password_hash, phone) VALUES (1, ?, ?, ?, ?)",
      [name, email, hash, phone || null]
    );

    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    console.error("Register error:", err);
    const message =
      process.env.NODE_ENV === "production"
        ? "Lỗi đăng ký"
        : err.message || "Lỗi đăng ký";
    res.status(500).json({ message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Thiếu email hoặc mật khẩu" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, role_id, name, email, password_hash FROM users WHERE email = ?",
      [email]
    );
    const user = rows[0];
    if (!user) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    const payload = { id: user.id, email: user.email, role_id: user.role_id };
    const secret = process.env.JWT_SECRET || "dev-boombaby-secret";
    const token = jwt.sign(payload, secret, { expiresIn: "7d" });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role_id: user.role_id },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi đăng nhập" });
  }
});

// Dev-friendly forgot password: returns a reset link instead of sending email
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ message: "Thiếu email" });

  try {
    await ensureResetTable();

    const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    const user = rows[0];

    // Always return success to avoid account enumeration
    if (!user) {
      return res.json({ ok: true });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    await pool.query("DELETE FROM password_resets WHERE user_id = ?", [user.id]);
    await pool.query(
      "INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
      [user.id, tokenHash, expiresAt]
    );

    const frontendBase = process.env.FRONTEND_BASE_URL || "http://localhost:5173";
    const resetLink = `${frontendBase}/reset-password?token=${token}`;
    return res.json({ ok: true, resetLink });
  } catch (err) {
    console.error("forgot-password error:", err);
    return res.status(500).json({ message: "Không thể xử lý yêu cầu. Vui lòng thử lại." });
  }
});

router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword) {
    return res.status(400).json({ message: "Thiếu token hoặc mật khẩu mới" });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ message: "Mật khẩu tối thiểu 6 ký tự" });
  }

  try {
    await ensureResetTable();
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const [rows] = await pool.query(
      "SELECT id, user_id, expires_at FROM password_resets WHERE token_hash = ? LIMIT 1",
      [tokenHash]
    );
    const row = rows[0];
    if (!row) return res.status(400).json({ message: "Link đặt lại mật khẩu không hợp lệ" });

    const expires = new Date(row.expires_at).getTime();
    if (!Number.isFinite(expires) || expires < Date.now()) {
      await pool.query("DELETE FROM password_resets WHERE id = ?", [row.id]);
      return res.status(400).json({ message: "Link đặt lại mật khẩu đã hết hạn" });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [hash, row.user_id]);
    await pool.query("DELETE FROM password_resets WHERE id = ?", [row.id]);

    return res.json({ ok: true });
  } catch (err) {
    console.error("reset-password error:", err);
    return res.status(500).json({ message: "Không thể đặt lại mật khẩu. Vui lòng thử lại." });
  }
});

// Authenticated change password
router.post("/change-password", authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Thiếu mật khẩu hiện tại hoặc mật khẩu mới" });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ message: "Mật khẩu tối thiểu 6 ký tự" });
  }

  try {
    const userId = req.user.id;
    const [rows] = await pool.query("SELECT password_hash FROM users WHERE id = ? LIMIT 1", [userId]);
    const user = rows[0];
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });

    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [hash, userId]);
    return res.json({ ok: true });
  } catch (err) {
    console.error("change-password error:", err);
    return res.status(500).json({ message: "Không thể đổi mật khẩu. Vui lòng thử lại." });
  }
});

export default router;

