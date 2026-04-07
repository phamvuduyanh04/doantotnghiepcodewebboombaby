/**
 * Trim demo products to a fixed count.
 *
 * Keeps products that are referenced by:
 * - cart_items
 * - order_items
 *
 * Then keeps the lowest-id remaining products until reaching --target (default 50).
 * Deletes the rest (and their product_images/product_sizes).
 *
 * Usage:
 *   cd backend
 *   node src/scripts/trim-products-to-count.js --target 50
 */

import pool from "../db.js";

function getArg(name, defaultValue) {
  const idx = process.argv.indexOf(name);
  if (idx === -1) return defaultValue;
  const v = process.argv[idx + 1];
  if (v === undefined) return defaultValue;
  return v;
}

const TARGET = Math.max(0, parseInt(getArg("--target", "50"), 10) || 0);

if (!TARGET) {
  console.log("[trim] TARGET=0 -> nothing to do.");
  process.exit(0);
}

function toInClause(list) {
  // For building placeholders safely, we still use parameters for values.
  return `(${list.map(() => "?").join(",")})`;
}

async function main() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[{ c: totalCount }]] = await conn.query(
      "SELECT COUNT(*) AS c FROM products"
    );

    console.log(`[trim] Current products: ${totalCount}`);
    if (totalCount <= TARGET) {
      await conn.rollback();
      console.log("[trim] Already at/below target -> nothing to delete.");
      return;
    }

    const [referencedRows] = await conn.query(
      `
      SELECT DISTINCT product_id
      FROM (
        SELECT product_id FROM cart_items
        UNION ALL
        SELECT product_id FROM order_items
      ) t
      WHERE product_id IS NOT NULL
      `
    );
    const referencedIds = referencedRows.map((r) => r.product_id);

    if (referencedIds.length >= TARGET) {
      await conn.rollback();
      console.log(
        `[trim] Referenced products (${referencedIds.length}) >= target (${TARGET}). Keeping everything.`
      );
      return;
    }

    const remaining = TARGET - referencedIds.length;

    let candidateIds = [];
    if (remaining > 0) {
      let sql = "SELECT id FROM products";
      const params = [];
      if (referencedIds.length > 0) {
        sql += ` WHERE id NOT IN ${toInClause(referencedIds)}`;
        params.push(...referencedIds);
      }
      sql += " ORDER BY id ASC LIMIT ?";
      params.push(remaining);

      const [candidateRows] = await conn.query(sql, params);
      candidateIds = candidateRows.map((r) => r.id);
    }

    const keepIds = [...referencedIds, ...candidateIds];

    if (keepIds.length !== TARGET) {
      console.log(
        `[trim] Warning: keepIds length (${keepIds.length}) != TARGET (${TARGET}). Proceeding with keepIds.`
      );
    }

    if (keepIds.length === 0) {
      // Should not happen here, but protect anyway.
      await conn.rollback();
      console.log("[trim] keepIds is empty -> nothing to do.");
      return;
    }

    const deleteSql = `
      SELECT id FROM products
      WHERE id NOT IN ${toInClause(keepIds)}
    `;
    const [deleteRows] = await conn.query(deleteSql, keepIds);
    const deleteIds = deleteRows.map((r) => r.id);

    console.log(`[trim] Deleting products: ${deleteIds.length}`);
    if (deleteIds.length === 0) {
      await conn.rollback();
      console.log("[trim] Nothing to delete after computing deleteIds.");
      return;
    }

    // Delete children first due to FK constraints.
    await conn.query(
      `DELETE FROM product_images WHERE product_id IN ${toInClause(deleteIds)}`,
      deleteIds
    );
    await conn.query(
      `DELETE FROM product_sizes WHERE product_id IN ${toInClause(deleteIds)}`,
      deleteIds
    );
    // Safety: these should not exist for deleteIds, because referencedIds are excluded,
    // but keep this to avoid FK issues.
    await conn.query(
      `DELETE FROM cart_items WHERE product_id IN ${toInClause(deleteIds)}`,
      deleteIds
    );
    await conn.query(
      `DELETE FROM order_items WHERE product_id IN ${toInClause(deleteIds)}`,
      deleteIds
    );

    await conn.query(
      `DELETE FROM products WHERE id IN ${toInClause(deleteIds)}`,
      deleteIds
    );

    await conn.commit();
    console.log("[trim] Done.");
  } catch (err) {
    await conn.rollback();
    console.error("[trim] Failed:", err);
    process.exitCode = 1;
  } finally {
    conn.release();
  }
}

main();

