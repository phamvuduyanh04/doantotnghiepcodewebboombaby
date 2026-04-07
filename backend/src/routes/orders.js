import { Router } from "express";
import pool from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();
router.use(authMiddleware);

const PAYMENT_METHODS = ["cod", "bank", "momo"];

// POST /api/orders - tạo đơn hàng từ giỏ hiện tại
router.post("/", async (req, res) => {
  const userId = req.user.id;
  const { addressId, paymentMethod: rawMethod, discountAmount, promoCode } = req.body;
  const paymentMethod = PAYMENT_METHODS.includes(rawMethod) ? rawMethod : "cod";
  const discount = Math.max(0, parseFloat(discountAmount) || 0);
  const codeToApply = typeof promoCode === "string" && promoCode.trim() && discount > 0 ? promoCode.trim().toUpperCase() : null;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [carts] = await conn.query(
      "SELECT id FROM carts WHERE user_id = ?",
      [userId]
    );
    if (!carts.length) {
      await conn.rollback();
      return res.status(400).json({ message: "Giỏ hàng trống" });
    }
    const cartId = carts[0].id;

    const [items] = await conn.query(
      "SELECT * FROM cart_items WHERE cart_id = ?",
      [cartId]
    );
    if (!items.length) {
      await conn.rollback();
      return res.status(400).json({ message: "Giỏ hàng trống" });
    }

    const subtotal = items.reduce(
      (sum, it) => sum + Number(it.unit_price) * it.quantity,
      0
    );
    const total = Math.max(0, subtotal - discount);

    const [orderResult] = await conn.query(
      "INSERT INTO orders (user_id, address_id, total_price, status) VALUES (?, ?, ?, 'pending')",
      [userId, addressId || null, total]
    );
    const orderId = orderResult.insertId;

    for (const it of items) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, size_label, quantity, unit_price) VALUES (?, ?, ?, ?, ?)",
        [orderId, it.product_id, it.size_label, it.quantity, it.unit_price]
      );
    }

    await conn.query("DELETE FROM cart_items WHERE cart_id = ?", [cartId]);

    await conn.query(
      "INSERT INTO payments (order_id, method, amount, status) VALUES (?, ?, ?, 'pending')",
      [orderId, paymentMethod, total]
    );

    if (codeToApply) {
      await conn.query(
        "UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ? AND is_active = 1",
        [codeToApply]
      );
    }

    await conn.commit();
    res.status(201).json({ id: orderId, total, paymentMethod });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Lỗi tạo đơn hàng" });
  } finally {
    conn.release();
  }
});

// GET /api/orders - danh sách đơn của user
router.get("/", async (req, res) => {
  try {
    const [orders] = await pool.query(
      "SELECT id, total_price, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh sách đơn hàng" });
  }
});

// GET /api/orders/:id - chi tiết đơn của user
router.get("/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    const [[order]] = await pool.query(
      "SELECT id, total_price, status, created_at FROM orders WHERE id = ? AND user_id = ? LIMIT 1",
      [orderId, req.user.id]
    );
    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    const [items] = await pool.query(
      `SELECT oi.product_id, oi.size_label, oi.quantity, oi.unit_price, p.name AS product_name
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?
       ORDER BY oi.id ASC`,
      [orderId]
    );

    const [[payment]] = await pool.query(
      "SELECT method, amount, status FROM payments WHERE order_id = ? LIMIT 1",
      [orderId]
    );

    return res.json({ order, items, payment: payment || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy chi tiết đơn hàng" });
  }
});

export default router;

