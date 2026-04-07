/**
 * Ảnh thật từ Pexels (miễn phí, có bản quyền sử dụng).
 * Nguồn: https://www.pexels.com
 */
const P = (id, w = 500) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${w}&fit=crop`;

// Map product id (theo schema) -> URL ảnh thật (trẻ em / thời trang)
// Pexels photo IDs: kids, clothing, children fashion
export const REAL_PRODUCT_IMAGES = {
  1: P("1619706"),   // Áo - two boys shirts (Vika Glitter)
  2: P("13666300"),  // Áo bé trai - children clothing (Dialo)
  3: P("9147140"),   // Quần/đồ - boy and girl costumes (Mikhail Nilov)
  4: P("7728035"),   // Đầm - girl dress (Rahman)
  5: P("1648374"),   // Bộ đồ - kids (Rene Asmussen)
};

// Banner trang chủ
export const BANNER_IMAGE = P("1648374", 1200);

/**
 * Ưu tiên ảnh từ API/DB (admin cập nhật); không có thì dùng ảnh mặc định Pexels.
 */
export function getProductImageUrl(product) {
  if (!product) return null;
  const fromApi = product.image || product.main_image;
  if (fromApi && typeof fromApi === "string" && fromApi.trim()) {
    return fromApi.trim();
  }
  const id = product.id || product.product_id;
  return REAL_PRODUCT_IMAGES[id] || null;
}
