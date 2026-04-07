import { Router } from "express";
import pool from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

async function getOrCreateCartId(userId) {
  const [carts] = await pool.query("SELECT id FROM carts WHERE user_id = ?", [
    userId,
  ]);
  if (carts.length) return carts[0].id;
  const [result] = await pool.query("INSERT INTO carts (user_id) VALUES (?)", [
    userId,
  ]);
  return result.insertId;
}

// GET /api/cart
router.get("/", async (req, res) => {
  try {
    const cartId = await getOrCreateCartId(req.user.id);
    const [items] = await pool.query(
      `SELECT ci.id, ci.product_id, ci.size_label, ci.quantity, ci.unit_price,
              p.name, p.main_image
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ?`,
      [cartId]
    );
    res.json({ cartId, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy giỏ hàng" });
  }
});

// POST /api/cart/items
router.post("/items", async (req, res) => {
  const { productId, sizeLabel, quantity } = req.body;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  if (!productId) {
    return res.status(400).json({ message: "Thiếu thông tin sản phẩm" });
  }

  try {
    const cartId = await getOrCreateCartId(req.user.id);

    const [[product]] = await pool.query(
      "SELECT price FROM products WHERE id = ?",
      [productId]
    );
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const [sizes] = await pool.query(
      "SELECT size_label, stock FROM product_sizes WHERE product_id = ?",
      [productId]
    );
    if (sizes.length > 0) {
      if (!sizeLabel || typeof sizeLabel !== "string" || !sizeLabel.trim()) {
        return res.status(400).json({ message: "Vui lòng chọn size" });
      }
      const sizeRow = sizes.find((s) => String(s.size_label).trim() === String(sizeLabel).trim());
      if (!sizeRow) {
        return res.status(400).json({ message: "Size không hợp lệ" });
      }
      const stock = parseInt(sizeRow.stock, 10) || 0;
      if (stock < qty) {
        return res.status(400).json({ message: "Size này không đủ hàng" });
      }
    }

    const [existing] = await pool.query(
      "SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? AND IFNULL(size_label,'') = IFNULL(?, '')",
      [cartId, productId, sizeLabel || null]
    );

    if (existing.length) {
      const current = existing[0];
      const newQty = current.quantity + qty;
      if (sizes.length > 0) {
        const sizeRow = sizes.find((s) => String(s.size_label).trim() === String(sizeLabel).trim());
        if (sizeRow && (parseInt(sizeRow.stock, 10) || 0) < newQty) {
          return res.status(400).json({ message: "Size này không đủ hàng" });
        }
      }
      await pool.query(
        "UPDATE cart_items SET quantity = ? WHERE id = ?",
        [newQty, current.id]
      );
    } else {
      await pool.query(
        "INSERT INTO cart_items (cart_id, product_id, size_label, quantity, unit_price) VALUES (?, ?, ?, ?, ?)",
        [cartId, productId, sizeLabel || null, qty, product.price]
      );
    }

    res.status(201).json({ message: "Đã thêm vào giỏ" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi thêm giỏ hàng" });
  }
});

// PUT /api/cart/items/:id
router.put("/items/:id", async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity <= 0) {
    return res.status(400).json({ message: "Số lượng không hợp lệ" });
  }

  try {
    await pool.query("UPDATE cart_items SET quantity = ? WHERE id = ?", [
      quantity,
      req.params.id,
    ]);
    res.json({ message: "Đã cập nhật số lượng" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật giỏ hàng" });
  }
});

// DELETE /api/cart/items/:id
router.delete("/items/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM cart_items WHERE id = ?", [req.params.id]);
    res.json({ message: "Đã xóa khỏi giỏ" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi xóa khỏi giỏ hàng" });
  }
});

export default router;

