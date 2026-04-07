import { Router } from "express";
import pool from "../db.js";
import { authMiddleware } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminAuth.js";

const router = Router();
router.use(authMiddleware);
router.use(adminOnly);

const ORDER_STATUSES = ["pending", "paid", "shipped", "completed", "cancelled"];

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [[{ total: ordersCount }]] = await pool.query(
      "SELECT COUNT(*) AS total FROM orders"
    );
    const [[{ total: productsCount }]] = await pool.query(
      "SELECT COUNT(*) AS total FROM products"
    );
    const [[{ total: usersCount }]] = await pool.query(
      "SELECT COUNT(*) AS total FROM users"
    );
    const [[{ total: revenue }]] = await pool.query(
      "SELECT COALESCE(SUM(total_price), 0) AS total FROM orders WHERE status IN ('paid','shipped','completed')"
    );
    res.json({
      ordersCount: Number(ordersCount),
      productsCount: Number(productsCount),
      usersCount: Number(usersCount),
      revenue: Number(revenue),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy thống kê" });
  }
});

// GET /api/admin/orders - danh sách tất cả đơn hàng
router.get("/orders", async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.id, o.user_id, o.total_price, o.status, o.created_at,
              u.name AS user_name, u.email AS user_email, u.phone AS user_phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );
    const [payments] = await pool.query(
      "SELECT order_id, method, amount, status AS payment_status FROM payments"
    );
    const payMap = Object.fromEntries(
      payments.map((p) => [p.order_id, { method: p.method, amount: p.amount, payment_status: p.payment_status }])
    );
    const list = orders.map((o) => ({
      ...o,
      payment: payMap[o.id] || null,
    }));
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh sách đơn hàng" });
  }
});

// GET /api/admin/orders/:id - chi tiết đơn (items)
router.get("/orders/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    const [[order]] = await pool.query(
      `SELECT o.id, o.user_id, o.total_price, o.status, o.created_at,
              u.name AS user_name, u.email, u.phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.id = ?`,
      [orderId]
    );
    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }
    const [items] = await pool.query(
      `SELECT oi.product_id, oi.size_label, oi.quantity, oi.unit_price, p.name AS product_name
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    const [[payment]] = await pool.query(
      "SELECT method, amount, status FROM payments WHERE order_id = ?",
      [orderId]
    );
    res.json({ ...order, items, payment: payment || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy chi tiết đơn hàng" });
  }
});

// PUT /api/admin/orders/:id/status - cập nhật trạng thái đơn
router.put("/orders/:id/status", async (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });
  }
  try {
    const [result] = await pool.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, orderId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }
    res.json({ message: "Đã cập nhật trạng thái", status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật đơn hàng" });
  }
});

// GET /api/admin/products - danh sách sản phẩm (admin, có tồn kho)
router.get("/products", async (req, res) => {
  try {
    const [products] = await pool.query(
      `SELECT p.id, p.name, p.description, p.price, p.gender, p.age_range, p.category_id,
              c.name AS category_name,
              COALESCE(pi.image_url, p.main_image) AS image
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_main = 1
       ORDER BY p.created_at DESC`
    );
    const [sizeRows] = await pool.query(
      "SELECT product_id, size_label, stock FROM product_sizes"
    );
    const byProduct = {};
    for (const s of sizeRows) {
      if (!byProduct[s.product_id]) byProduct[s.product_id] = [];
      byProduct[s.product_id].push({ size_label: s.size_label, stock: s.stock });
    }
    const list = products.map((p) => ({
      ...p,
      sizes: byProduct[p.id] || [],
    }));
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh sách sản phẩm" });
  }
});

// GET /api/admin/products/:id - chi tiết sản phẩm (để sửa)
router.get("/products/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    const [[product]] = await pool.query(
      `SELECT p.id, p.name, p.description, p.price, p.gender, p.age_range, p.category_id, p.main_image,
              c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [productId]
    );
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    const [sizes] = await pool.query(
      "SELECT id, size_label, stock FROM product_sizes WHERE product_id = ? ORDER BY size_label",
      [productId]
    );
    const [images] = await pool.query(
      "SELECT id, image_url, is_main FROM product_images WHERE product_id = ? ORDER BY is_main DESC",
      [productId]
    );
    const [categories] = await pool.query("SELECT id, name FROM categories ORDER BY name");
    res.json({ ...product, sizes, images, categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy chi tiết sản phẩm" });
  }
});

// PUT /api/admin/products/:id - cập nhật sản phẩm (gồm ảnh chính)
router.put("/products/:id", async (req, res) => {
  const productId = req.params.id;
  const { name, description, price, category_id, gender, age_range, main_image } = req.body;
  if (!name || price == null) {
    return res.status(400).json({ message: "Thiếu tên hoặc giá" });
  }
  const numPrice = parseFloat(price);
  if (isNaN(numPrice) || numPrice < 0) {
    return res.status(400).json({ message: "Giá không hợp lệ" });
  }
  try {
    const [result] = await pool.query(
      `UPDATE products SET name = ?, description = ?, price = ?, category_id = ?, gender = ?, age_range = ?, main_image = ?
       WHERE id = ?`,
      [name, description || null, numPrice, category_id || null, gender || "unisex", age_range || null, main_image || null, productId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.json({ message: "Đã cập nhật sản phẩm" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật sản phẩm" });
  }
});

// PUT /api/admin/products/:id/sizes - cập nhật tồn kho theo size
router.put("/products/:id/sizes", async (req, res) => {
  const productId = req.params.id;
  const { sizes } = req.body;
  if (!Array.isArray(sizes)) {
    return res.status(400).json({ message: "Cần gửi mảng sizes" });
  }
  try {
    for (const row of sizes) {
      const label = String(row.size_label || "").trim();
      const stock = parseInt(row.stock, 10);
      if (!label || isNaN(stock) || stock < 0) continue;
      await pool.query(
        "UPDATE product_sizes SET stock = ? WHERE product_id = ? AND size_label = ?",
        [stock, productId, label]
      );
    }
    res.json({ message: "Đã cập nhật tồn kho" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật tồn kho" });
  }
});

// PUT /api/admin/products/:id/images - cập nhật toàn bộ danh sách ảnh
router.put("/products/:id/images", async (req, res) => {
  const productId = req.params.id;
  const { images } = req.body;
  if (!Array.isArray(images)) {
    return res.status(400).json({ message: "Cần gửi mảng images" });
  }
  // Validate từng ảnh
  for (const img of images) {
    if (!img.image_url || typeof img.image_url !== "string") {
      return res.status(400).json({ message: "Mỗi ảnh phải có image_url hợp lệ" });
    }
  }
  // Đảm bảo đúng 1 ảnh chính; nếu không có thì tự đặt ảnh đầu
  const mainCount = images.filter((i) => i.is_main).length;
  if (images.length > 0 && mainCount === 0) {
    images[0].is_main = true;
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    // Xóa toàn bộ ảnh cũ
    await conn.query("DELETE FROM product_images WHERE product_id = ?", [productId]);
    // Insert lại theo thứ tự mới
    for (const img of images) {
      await conn.query(
        "INSERT INTO product_images (product_id, image_url, is_main) VALUES (?, ?, ?)",
        [productId, img.image_url.trim(), img.is_main ? 1 : 0]
      );
    }
    // Đồng bộ main_image trên bảng products
    const mainImg = images.find((i) => i.is_main);
    if (mainImg) {
      await conn.query(
        "UPDATE products SET main_image = ? WHERE id = ?",
        [mainImg.image_url.trim(), productId]
      );
    }
    await conn.commit();
    res.json({ message: "Đã cập nhật hình ảnh" });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật hình ảnh" });
  } finally {
    conn.release();
  }
});

// GET /api/admin/categories - danh sách danh mục (cho form sửa sản phẩm)
router.get("/categories", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name FROM categories ORDER BY name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh mục" });
  }
});

// PUT /api/admin/orders/:id/payment - đánh dấu đã thanh toán
router.put("/orders/:id/payment", async (req, res) => {
  const orderId = req.params.id;
  try {
    const [payResult] = await pool.query(
      "UPDATE payments SET status = 'success', paid_at = NOW() WHERE order_id = ?",
      [orderId]
    );
    if (payResult.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy thanh toán cho đơn này" });
    }
    await pool.query("UPDATE orders SET status = 'paid' WHERE id = ? AND status = 'pending'", [orderId]);
    res.json({ message: "Đã đánh dấu thanh toán thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật thanh toán" });
  }
});

// ========== Phương thức thanh toán ==========
// GET /api/admin/payment-methods
router.get("/payment-methods", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM payment_methods ORDER BY sort_order, id"
    );
    const list = rows.map((r) => ({
      ...r,
      config: typeof r.config === "string" ? (r.config ? JSON.parse(r.config) : null) : r.config,
    }));
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh sách" });
  }
});

// GET /api/admin/payment-methods/:id
router.get("/payment-methods/:id", async (req, res) => {
  try {
    const [[row]] = await pool.query("SELECT * FROM payment_methods WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ message: "Không tìm thấy" });
    const config = typeof row.config === "string" ? (row.config ? JSON.parse(row.config) : null) : row.config;
    res.json({ ...row, config });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi" });
  }
});

// PUT /api/admin/payment-methods/:id
router.put("/payment-methods/:id", async (req, res) => {
  const id = req.params.id;
  const { name, description, config, is_active, sort_order } = req.body;
  try {
    const [[existing]] = await pool.query("SELECT * FROM payment_methods WHERE id = ?", [id]);
    if (!existing) return res.status(404).json({ message: "Không tìm thấy" });
    const configStr = config != null ? (typeof config === "string" ? config : JSON.stringify(config)) : existing.config;
    await pool.query(
      `UPDATE payment_methods SET name = ?, description = ?, config = ?, is_active = ?, sort_order = ? WHERE id = ?`,
      [
        name !== undefined && name !== null ? String(name) : existing.name,
        description !== undefined ? description : existing.description,
        configStr,
        is_active !== undefined && is_active !== null ? (is_active ? 1 : 0) : existing.is_active,
        sort_order !== undefined && sort_order !== null ? parseInt(sort_order, 10) : existing.sort_order,
        id,
      ]
    );
    res.json({ message: "Đã cập nhật" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật" });
  }
});

// ========== Mã giảm giá ==========
// GET /api/admin/promo
router.get("/promo", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM promo_codes ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh sách mã giảm giá" });
  }
});

// GET /api/admin/promo/:id
router.get("/promo/:id", async (req, res) => {
  try {
    const [[row]] = await pool.query("SELECT * FROM promo_codes WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ message: "Không tìm thấy mã" });
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi" });
  }
});

// POST /api/admin/promo
router.post("/promo", async (req, res) => {
  const { code, discount_type, discount_value, min_order_amount, max_uses, start_date, end_date, is_active, description } = req.body;
  if (!code || !discount_type || discount_value == null) {
    return res.status(400).json({ message: "Thiếu code, discount_type hoặc discount_value" });
  }
  if (!["percent", "fixed"].includes(discount_type)) {
    return res.status(400).json({ message: "discount_type phải là percent hoặc fixed" });
  }
  const value = parseFloat(discount_value);
  if (isNaN(value) || value < 0) return res.status(400).json({ message: "discount_value không hợp lệ" });
  try {
    await pool.query(
      `INSERT INTO promo_codes (code, discount_type, discount_value, min_order_amount, max_uses, start_date, end_date, is_active, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(code).trim().toUpperCase(),
        discount_type,
        value,
        min_order_amount != null ? parseFloat(min_order_amount) : null,
        max_uses != null ? parseInt(max_uses, 10) : null,
        start_date || null,
        end_date || null,
        is_active !== false && is_active !== 0 ? 1 : 0,
        description || null,
      ]
    );
    res.status(201).json({ message: "Đã thêm mã giảm giá" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ message: "Mã đã tồn tại" });
    console.error(err);
    res.status(500).json({ message: "Lỗi thêm mã" });
  }
});

// PUT /api/admin/promo/:id
router.put("/promo/:id", async (req, res) => {
  const id = req.params.id;
  const { code, discount_type, discount_value, min_order_amount, max_uses, start_date, end_date, is_active, description } = req.body;
  if (!["percent", "fixed"].includes(discount_type) && discount_type !== undefined) {
    return res.status(400).json({ message: "discount_type phải là percent hoặc fixed" });
  }
  try {
    const [[existing]] = await pool.query("SELECT id FROM promo_codes WHERE id = ?", [id]);
    if (!existing) return res.status(404).json({ message: "Không tìm thấy mã" });
    const updates = [];
    const params = [];
    if (code !== undefined) { updates.push("code = ?"); params.push(String(code).trim().toUpperCase()); }
    if (discount_type !== undefined) { updates.push("discount_type = ?"); params.push(discount_type); }
    if (discount_value !== undefined) { updates.push("discount_value = ?"); params.push(parseFloat(discount_value)); }
    if (min_order_amount !== undefined) { updates.push("min_order_amount = ?"); params.push(min_order_amount ? parseFloat(min_order_amount) : null); }
    if (max_uses !== undefined) { updates.push("max_uses = ?"); params.push(max_uses != null ? parseInt(max_uses, 10) : null); }
    if (start_date !== undefined) { updates.push("start_date = ?"); params.push(start_date || null); }
    if (end_date !== undefined) { updates.push("end_date = ?"); params.push(end_date || null); }
    if (is_active !== undefined) { updates.push("is_active = ?"); params.push(is_active ? 1 : 0); }
    if (description !== undefined) { updates.push("description = ?"); params.push(description || null); }
    if (updates.length) {
      params.push(id);
      await pool.query(`UPDATE promo_codes SET ${updates.join(", ")} WHERE id = ?`, params);
    }
    res.json({ message: "Đã cập nhật" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ message: "Mã đã tồn tại" });
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật" });
  }
});

// DELETE /api/admin/promo/:id
router.delete("/promo/:id", async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM promo_codes WHERE id = ?", [req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ message: "Không tìm thấy mã" });
    res.json({ message: "Đã xóa" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi xóa" });
  }
});

export default router;