import { Router } from "express";
import pool from "../db.js";

const router = Router();

const SELECT_LIST = `SELECT p.id, p.name, p.description, p.price, p.gender, p.age_range,
               COALESCE(pi.image_url, p.main_image) AS image
        FROM products p
        LEFT JOIN product_images pi
          ON pi.product_id = p.id AND pi.is_main = 1`;

function buildProductWhere(gender, q) {
  const conditions = [];
  const params = [];
  if (gender === "girl") {
    conditions.push("p.gender IN ('girl', 'unisex')");
  } else if (gender === "boy") {
    conditions.push("p.gender IN ('boy', 'unisex')");
  }
  const needle = (q || "").trim();
  if (needle) {
    conditions.push("(p.name LIKE ? OR p.description LIKE ?)");
    params.push(`%${needle}%`, `%${needle}%`);
  }
  const whereSql = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  return { whereSql, params };
}

// GET /api/products?gender=boy|girl (không gửi = tất cả)
// GET /api/products?page=1&limit=12&gender=...&q=... → { items, total, page, limit, totalPages }
router.get("/", async (req, res) => {
  try {
    const gender = req.query.gender;
    const q = req.query.q;
    const pageRaw = parseInt(req.query.page, 10);
    const limitRaw = parseInt(req.query.limit, 10);
    const usePagination = !Number.isNaN(pageRaw) && pageRaw >= 1;
    const page = usePagination ? pageRaw : 1;
    const limit =
      usePagination && !Number.isNaN(limitRaw) && limitRaw >= 1
        ? Math.min(limitRaw, 100)
        : 12;

    const { whereSql, params } = buildProductWhere(gender, q);

    if (!usePagination) {
      let sql = `${SELECT_LIST}${whereSql} ORDER BY p.created_at DESC`;
      const [rows] = await pool.query(sql, params);
      return res.json(rows);
    }

    const countSql = `SELECT COUNT(*) AS total FROM products p${whereSql}`;
    const [[{ total }]] = await pool.query(countSql, params);

    const offset = (page - 1) * limit;
    const dataSql = `${SELECT_LIST}${whereSql} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
    const [rows] = await pool.query(dataSql, [...params, limit, offset]);

    const totalPages = Math.max(1, Math.ceil(Number(total) / limit));

    return res.json({
      items: rows,
      total: Number(total),
      page,
      limit,
      totalPages,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy danh sách sản phẩm" });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const productId = req.params.id;

    const [[product]] = await pool.query(
      `SELECT p.id, p.name, p.description, p.price, p.gender, p.age_range,
              COALESCE(pi.image_url, p.main_image) AS image
       FROM products p
       LEFT JOIN product_images pi
         ON pi.product_id = p.id AND pi.is_main = 1
       WHERE p.id = ?`,
      [productId]
    );

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const [sizes] = await pool.query(
      "SELECT size_label, stock FROM product_sizes WHERE product_id = ? ORDER BY size_label",
      [productId]
    );

    // ── Lấy toàn bộ ảnh, ảnh chính lên đầu ──────────────────────────────────
    const [images] = await pool.query(
      `SELECT image_url, is_main
       FROM product_images
       WHERE product_id = ?
       ORDER BY is_main DESC`,
      [productId]
    );
    // ─────────────────────────────────────────────────────────────────────────

    res.json({ ...product, sizes, images });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy chi tiết sản phẩm" });
  }
});

export default router;