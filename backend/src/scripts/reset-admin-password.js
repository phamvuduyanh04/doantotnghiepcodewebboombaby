/**
 * Đặt lại mật khẩu admin thành "admin123"
 * Chạy: node src/scripts/reset-admin-password.js (từ thư mục backend)
 */
import bcrypt from "bcryptjs";
import pool from "../db.js";

async function main() {
  const password = "admin123";
  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "UPDATE users SET password_hash = ? WHERE email = ?",
    [hash, "admin@boombaby.com"]
  );
  if (result.affectedRows === 0) {
    console.log("Không tìm thấy user admin@boombaby.com. Kiểm tra lại database.");
  } else {
    console.log("Đã đặt lại mật khẩu admin@boombaby.com thành: admin123");
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
