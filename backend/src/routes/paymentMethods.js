import { Router } from "express";
import pool from "../db.js";

const router = Router();

// GET /api/payment-methods - danh sách phương thức đang bật (cho trang thanh toán)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, code, name, description, config FROM payment_methods WHERE is_active = 1 ORDER BY sort_order, id"
    );
    const list = rows.map((r) => ({
      ...r,
      config: typeof r.config === "string" ? (r.config ? JSON.parse(r.config) : null) : r.config,
    }));
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy phương thức thanh toán" });
  }
});

export default router;
