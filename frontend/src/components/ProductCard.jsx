import { useState } from "react";
import { Link } from "react-router-dom";
import { getProductImageUrl } from "../config/productImages.js";
import "./ProductCard.css";

const PLACEHOLDER = "/images/placeholder.svg";

function getFallbackUrl(path) {
  if (!path) return PLACEHOLDER;
  return path.replace(/\.(jpg|jpeg|png)$/i, ".svg");
}

function ProductCard({ product }) {
  const realUrl = getProductImageUrl(product);
  const [imgSrc, setImgSrc] = useState(realUrl || getFallbackUrl(product.image) || PLACEHOLDER);

  const handleError = () => setImgSrc(PLACEHOLDER);

  return (
    <div className="bb-product-card">
      <img src={imgSrc} alt={product.name} onError={handleError} />
      <h3>{product.name}</h3>
      <p className="bb-product-card__price">
        {product.price != null ? Number(product.price).toLocaleString("vi-VN") : "—"} đ
      </p>
      <Link to={`/products/${product.id}`} className="bb-btn-secondary">
        Xem chi tiết
      </Link>
    </div>
  );
}

export default ProductCard;

