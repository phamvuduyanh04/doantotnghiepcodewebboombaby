import { Router } from "express";
import pool from "../db.js";

const router = Router();

// POST /api/promo/validate - kiểm tra mã giảm giá (không cần đăng nhập)
router.post("/validate", async (req, res) => {
  const { code, subtotal } = req.body;
  const total = parseFloat(subtotal) || 0;
  if (!code || typeof code !== "string" || !code.trim()) {
    return res.json({ valid: false, discount: 0, message: "Vui lòng nhập mã" });
  }
  const searchCode = code.trim().toUpperCase();
  try {
    const [[row]] = await pool.query(
      "SELECT * FROM promo_codes WHERE code = ? AND is_active = 1",
      [searchCode]
    );
    if (!row) {
      return res.json({ valid: false, discount: 0, message: "Mã không tồn tại hoặc đã hết hiệu lực" });
    }
    const now = new Date();
    if (row.start_date && new Date(row.start_date) > now) {
      return res.json({ valid: false, discount: 0, message: "Mã chưa đến thời gian áp dụng" });
    }
    if (row.end_date && new Date(row.end_date) < now) {
      return res.json({ valid: false, discount: 0, message: "Mã đã hết hạn" });
    }
    if (row.max_uses != null && row.used_count >= row.max_uses) {
      return res.json({ valid: false, discount: 0, message: "Mã đã hết lượt sử dụng" });
    }
    const minOrder = parseFloat(row.min_order_amount) || 0;
    if (total < minOrder) {
      return res.json({
        valid: false,
        discount: 0,
        message: `Đơn tối thiểu ${minOrder.toLocaleString("vi-VN")}₫ để áp dụng mã`,
      });
    }
    let discount = 0;
    if (row.discount_type === "fixed") {
      discount = Math.min(parseFloat(row.discount_value) || 0, total);
    } else {
      discount = Math.round((total * (parseFloat(row.discount_value) || 0)) / 100);
      discount = Math.min(discount, total);
    }
    return res.json({
      valid: true,
      discount,
      message: row.description || `Giảm ${discount.toLocaleString("vi-VN")}₫`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ valid: false, discount: 0, message: "Lỗi kiểm tra mã" });
  }
});

export default router;
