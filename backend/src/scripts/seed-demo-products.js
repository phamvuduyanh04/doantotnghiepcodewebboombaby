/**
 * Seed demo products WITHOUT random mismatched images.
 *
 * Uses ONLY the local images that exist in `frontend/public/images`
 * so that product description matches the chosen image/template.
 *
 * Run:
 *   cd backend
 *   node src/scripts/seed-demo-products.js --count 300 --fixExisting true
 */

import pool from "../db.js";

function getArg(name, defaultValue) {
  const idx = process.argv.indexOf(name);
  if (idx === -1) return defaultValue;
  const v = process.argv[idx + 1];
  if (v === undefined) return defaultValue;
  return v;
}

function toBool(v, fallback) {
  if (v === undefined || v === null) return fallback;
  const s = String(v).toLowerCase().trim();
  if (["1", "true", "yes", "y", "on"].includes(s)) return true;
  if (["0", "false", "no", "n", "off"].includes(s)) return false;
  return fallback;
}

function makeRng(seed) {
  // Deterministic PRNG (mulberry32)
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

const COUNT = Math.max(0, parseInt(getArg("--count", "300"), 10) || 0);
const SEED = getArg("--seed", "");
const FIX_EXISTING = toBool(getArg("--fixExisting", "true"), true);

const rng = makeRng(SEED ? parseInt(SEED, 10) : Date.now());

// These images exist under `frontend/public/images/*.svg`.
const IMG = {
  shirt_rainbow_front: "/images/shirt_rainbow_front.svg",
  shirt_hero_front: "/images/shirt_hero_front.svg",
  short_jean_front: "/images/short_jean_front.svg",
  dress_princess_front: "/images/dress_princess_front.svg",
  set_pajama_front: "/images/set_pajama_front.svg",
  // optional second image for variety
  shirt_rainbow_back: "/images/shirt_rainbow_back.svg",
  shirt_hero: "/images/shirt_hero.svg",
  short_jean: "/images/short_jean.svg",
  dress_princess: "/images/dress_princess.svg",
  set_pajama: "/images/set_pajama.svg",
};

const AGE_RANGES = ["2-4 tuổi", "3-6 tuổi", "4-8 tuổi", "5-9 tuổi"];

// Style templates: category + gender + image pool + name/description keywords.
const STYLES = [
  {
    category_id: 1, // Áo
    gender: "girl",
    key: "rainbow",
    main: IMG.shirt_rainbow_front,
    extra: IMG.shirt_rainbow_back,
    priceBase: 199000,
    name: (i) => `Áo thun BoomBaby cầu vồng #${i}`,
    desc: () =>
      `Áo thun cotton mềm in hình cầu vồng dễ thương, thấm hút tốt, phù hợp bé diện đi học hoặc đi chơi.`,
  },
  {
    category_id: 1, // Áo
    gender: "boy",
    key: "hero",
    main: IMG.shirt_hero_front,
    extra: IMG.shirt_hero,
    priceBase: 189000,
    name: (i) => `Áo thun BoomBaby siêu anh hùng #${i}`,
    desc: () =>
      `Áo thun cho bé trai, chất liệu mềm mịn, in hình siêu anh hùng nổi bật, dễ phối cùng quần áo khác.`,
  },
  {
    category_id: 2, // Quần
    gender: "unisex",
    key: "jean",
    main: IMG.short_jean_front,
    extra: IMG.short_jean,
    priceBase: 159000,
    name: (i) => `Quần short jean BoomBaby cá tính #${i}`,
    desc: () =>
      `Quần short jean co giãn nhẹ, thoáng mát, dễ vận động; phong cách cá tính cho bé trong mọi hoạt động.`,
  },
  {
    category_id: 3, // Đầm
    gender: "girl",
    key: "princess",
    main: IMG.dress_princess_front,
    extra: IMG.dress_princess,
    priceBase: 349000,
    name: (i) => `Đầm công chúa BoomBaby #${i}`,
    desc: () =>
      `Đầm công chúa voan mềm, thiết kế nhiều tầng đáng yêu; phù hợp chụp ảnh, dự tiệc hoặc dạo chơi cùng gia đình.`,
  },
  {
    category_id: 4, // Bộ
    gender: "unisex",
    key: "pajama",
    main: IMG.set_pajama_front,
    extra: IMG.set_pajama,
    priceBase: 259000,
    name: (i) => `Bộ đồ ngủ BoomBaby thú cưng #${i}`,
    desc: () =>
      `Bộ đồ ngủ mềm mại in hình thú cưng dễ thương, thấm hút êm ái giúp bé ngủ ngon và thoải mái mỗi đêm.`,
  },
];

function randomPrice(base) {
  // Variation +/- 15%
  const factor = 0.85 + rng() * 0.3;
  return Math.round(base * factor);
}

function sizeStock() {
  // Prefer S/M/L always for simplicity
  return [
    { size_label: "S", stock: Math.floor(5 + rng() * 25) },
    { size_label: "M", stock: Math.floor(5 + rng() * 25) },
    { size_label: "L", stock: Math.floor(5 + rng() * 25) },
  ];
}

async function fixExistingJpgToSvg() {
  // Map old schema.sql demo values (jpg) to existing local svg.
  const maps = [
    ["/images/shirt_rainbow.jpg", "/images/shirt_rainbow.svg"],
    ["/images/shirt_hero.jpg", "/images/shirt_hero.svg"],
    ["/images/short_jean.jpg", "/images/short_jean.svg"],
    ["/images/dress_princess.jpg", "/images/dress_princess.svg"],
    ["/images/set_pajama.jpg", "/images/set_pajama.svg"],
    ["/images/shirt_rainbow_front.jpg", "/images/shirt_rainbow_front.svg"],
    ["/images/shirt_rainbow_back.jpg", "/images/shirt_rainbow_back.svg"],
    ["/images/shirt_hero_front.jpg", "/images/shirt_hero_front.svg"],
    ["/images/short_jean_front.jpg", "/images/short_jean_front.svg"],
    ["/images/dress_princess_front.jpg", "/images/dress_princess_front.svg"],
    ["/images/set_pajama_front.jpg", "/images/set_pajama_front.svg"],

    // Remote demo URLs (found in DB) -> local SVGs
    [
      "https://dongphucbonmua.com/wp-content/uploads/2023/07/ao-thun-7-sac-cau-vong-2.jpg",
      "/images/shirt_rainbow_front.svg",
    ],
  ];

  for (const [from, to] of maps) {
    // update products.main_image
    await pool.query("UPDATE products SET main_image = ? WHERE main_image = ?", [to, from]);
    // update product_images.image_url
    await pool.query("UPDATE product_images SET image_url = ? WHERE image_url = ?", [to, from]);
  }
}

async function main() {
  if (FIX_EXISTING) {
    console.log("[seed] Fixing existing demo images (jpg->svg)...");
    await fixExistingJpgToSvg();
  }

  if (COUNT === 0) {
    console.log("[seed] COUNT=0 -> nothing to do.");
    return;
  }

  console.log(`[seed] Creating ${COUNT} products (template-aligned images only)...`);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    for (let i = 1; i <= COUNT; i++) {
      const style = STYLES[i % STYLES.length];
      const age_range = pick(rng, AGE_RANGES);
      const price = randomPrice(style.priceBase);

      const [result] = await conn.query(
        "INSERT INTO products (category_id, name, description, price, gender, age_range, main_image) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [style.category_id, style.name(i), style.desc(), price, style.gender, age_range, style.main]
      );

      const productId = result.insertId;

      const sizes = sizeStock();
      for (const s of sizes) {
        await conn.query(
          "INSERT INTO product_sizes (product_id, size_label, stock) VALUES (?, ?, ?)",
          [productId, s.size_label, s.stock]
        );
      }

      // main image
      await conn.query(
        "INSERT INTO product_images (product_id, image_url, is_main) VALUES (?, ?, 1)",
        [productId, style.main]
      );
      // extra image (optional)
      if (style.extra && style.extra !== style.main) {
        await conn.query(
          "INSERT INTO product_images (product_id, image_url, is_main) VALUES (?, ?, 0)",
          [productId, style.extra]
        );
      }
    }

    await conn.commit();
    console.log("[seed] Done.");
  } catch (err) {
    await conn.rollback();
    console.error("[seed] Failed:", err);
  } finally {
    conn.release();
  }
}

main()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

