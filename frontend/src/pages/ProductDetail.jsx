import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { getProductImageUrl } from "../config/productImages.js";
import "./ProductDetail.css";
import { useAuth } from "../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { user, token } = useAuth();

  useEffect(() => {
    axios
      .get(`${API_BASE}/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        setActiveImg(0);
      })
      .catch((err) => console.error(err));
  }, [id]);

  // Track recently viewed
  useEffect(() => {
    const pid = String(id || "").trim();
    if (!pid) return;
    try {
      const raw = localStorage.getItem("bb_recent");
      const arr = raw ? JSON.parse(raw) : [];
      const next = [pid, ...(Array.isArray(arr) ? arr : [])].filter((x, i, a) => a.indexOf(x) === i).slice(0, 12);
      localStorage.setItem("bb_recent", JSON.stringify(next));
    } catch (_) {}
  }, [id]);

  // Reset selected size when product changes
  useEffect(() => {
    setSelectedSize(null);
  }, [id]);

  if (!product) return <p>Đang tải...</p>;

  // ── Build image list ───────────────────────────────────────────────────────
  // Ưu tiên: product.images[] từ DB → fallback getProductImageUrl → fallback placeholder
  const fallbackUrl =
    getProductImageUrl(product) ||
    (product.image ? product.image.replace(/\.(jpg|jpeg|png)$/i, ".svg") : null) ||
    "/images/placeholder.svg";

  const imageList =
    product.images && product.images.length > 0
      ? product.images.map((i) => i.image_url).filter(Boolean)
      : [fallbackUrl];

  const currentImg = imageList[activeImg] || fallbackUrl;
  // ────────────────────────────────────────────────────────────────────────────

  const hasSizes = product.sizes && product.sizes.length > 0;
  const canAddToCart = !hasSizes || selectedSize !== null;

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login", { state: { returnTo: `/products/${id}` } });
      return;
    }
    if (hasSizes && !selectedSize) return;
    try {
      setMessage("");
      await axios.post(
        `${API_BASE}/cart/items`,
        {
          productId: product.id,
          sizeLabel: hasSizes ? selectedSize : null,
          quantity: 1,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Đã thêm vào giỏ hàng");
    } catch (err) {
      setMessage(err.response?.data?.message || "Thêm giỏ hàng thất bại");
    }
  };

  return (
    <div className="bb-product-detail">
      {/* ── Image gallery ── */}
      <div className="bb-product-detail__gallery">
        {/* Main image */}
        <div className="bb-product-detail__main-img-wrap">
          <img
            src={currentImg}
            alt={product.name}
            className="bb-product-detail__main-img"
            onError={(e) => { e.target.src = "/images/placeholder.svg"; }}
          />
        </div>

        {/* Thumbnails — chỉ hiện khi có > 1 ảnh */}
        {imageList.length > 1 && (
          <div className="bb-product-detail__thumbs">
            {imageList.map((url, i) => (
              <button
                key={i}
                type="button"
                className={`bb-product-detail__thumb${activeImg === i ? " bb-product-detail__thumb--active" : ""}`}
                onClick={() => setActiveImg(i)}
              >
                <img
                  src={url}
                  alt={`Ảnh ${i + 1}`}
                  onError={(e) => { e.target.src = "/images/placeholder.svg"; }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Product info ── */}
      <div className="bb-product-detail__info">
        <h1>{product.name}</h1>
        <p className="bb-product-detail__price">
          {product.price?.toLocaleString("vi-VN")} đ
        </p>

        {product.description && (
          <p className="bb-product-detail__desc">{product.description}</p>
        )}

        {/* Chọn size */}
        <div className="bb-product-detail__size">
          <span className="bb-product-detail__size-label">Chọn size:</span>
          {hasSizes ? (
            <div className="bb-product-detail__size-list">
              {product.sizes.map((s) => {
                const outOfStock = (s.stock || 0) <= 0;
                const isSelected = selectedSize === s.size_label;
                return (
                  <button
                    key={s.size_label}
                    type="button"
                    className={`bb-product-detail__size-btn ${isSelected ? "bb-product-detail__size-btn--active" : ""}`}
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(s.size_label)}
                    title={outOfStock ? "Hết hàng" : `Size ${s.size_label}${s.stock != null ? ` · Còn ${s.stock}` : ""}`}
                  >
                    {s.size_label}
                    {!outOfStock && s.stock != null && <span className="bb-product-detail__size-stock"> ({s.stock})</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="bb-product-detail__size-none">Free size / Đang cập nhật</span>
          )}
        </div>

        {/* Gợi ý chọn size */}
        <div className="bb-product-detail__size-tip">
          <span className="bb-product-detail__size-tip-icon">💡</span>
          <span>Đo chiều cao bé (đứng thẳng từ đỉnh đầu đến gót chân) và đối chiếu bảng size. </span>
          <Link to="/support/huong-dan-size" className="bb-product-detail__size-tip-link">
            Xem hướng dẫn chọn size
          </Link>
        </div>

        <button
          className="bb-btn-primary"
          onClick={handleAddToCart}
          disabled={!canAddToCart}
        >
          Thêm vào giỏ
        </button>
        {message && <p className="bb-product-detail__message">{message}</p>}
      </div>
    </div>
  );
}

export default ProductDetail;