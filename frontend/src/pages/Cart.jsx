import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getProductImageUrl } from "../config/productImages.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Cart.css";

const API_BASE = "http://localhost:5000/api";

function getImageUrl(item) {
  const url = getProductImageUrl({ id: item.product_id, image: item.main_image, main_image: item.main_image });
  if (url) return url;
  return "/images/placeholder.svg";
}

function Cart() {
  const { user, token } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const navigate = useNavigate();

  const fetchCart = () => {
    if (!user || !token) return;
    setLoading(true);
    axios
      .get(`${API_BASE}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setCart(res.data))
      .catch(() => setCart({ items: [] }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || !token) return;
    fetchCart();
  }, [user, token, navigate]);

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { returnTo: "/cart" } });
    }
  }, [user, navigate]);

  const updateQuantity = async (itemId, newQty) => {
    if (newQty < 1) return;
    setUpdating(itemId);
    try {
      await axios.put(
        `${API_BASE}/cart/items/${itemId}`,
        { quantity: newQty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCart();
    } catch {
      setUpdating(null);
    }
    setUpdating(null);
  };

  const removeItem = async (itemId) => {
    setUpdating(itemId);
    try {
      await axios.delete(`${API_BASE}/cart/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCart();
    } catch {
      setUpdating(null);
    }
    setUpdating(null);
  };

  const total = cart.items.reduce(
    (sum, it) => sum + Number(it.unit_price) * it.quantity,
    0
  );

  if (!user) return null;

  if (loading) {
    return (
      <div className="bb-cart">
        <div className="bb-cart__loading">Đang tải giỏ hàng...</div>
      </div>
    );
  }

  return (
    <div className="bb-cart">
      <h1 className="bb-cart__title">Giỏ hàng</h1>

      {cart.items.length === 0 ? (
        <div className="bb-cart__empty">
          <div className="bb-cart__empty-icon">🛒</div>
          <p>Giỏ hàng của bạn đang trống</p>
          <Link to="/products" className="bb-btn-primary">
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <>
          <div className="bb-cart__list">
            {cart.items.map((it) => {
              const lineTotal = Number(it.unit_price) * it.quantity;
              const isUpdating = updating === it.id;
              return (
                <div key={it.id} className="bb-cart-item">
                  <Link to={`/products/${it.product_id}`} className="bb-cart-item__img-wrap">
                    <img
                      src={getImageUrl(it)}
                      alt={it.name}
                      onError={(e) => { e.target.src = "/images/placeholder.svg"; }}
                    />
                  </Link>
                  <div className="bb-cart-item__info">
                    <Link to={`/products/${it.product_id}`} className="bb-cart-item__name">
                      {it.name}
                    </Link>
                    <p className="bb-cart-item__meta">
                      Size: {it.size_label || "Free size"} · {Number(it.unit_price).toLocaleString("vi-VN")} đ/sản phẩm
                    </p>
                    <div className="bb-cart-item__actions">
                      <div className="bb-cart-item__qty">
                        <button
                          type="button"
                          disabled={isUpdating || it.quantity <= 1}
                          onClick={() => updateQuantity(it.id, it.quantity - 1)}
                          aria-label="Giảm số lượng"
                        >
                          −
                        </button>
                        <span>{it.quantity}</span>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => updateQuantity(it.id, it.quantity + 1)}
                          aria-label="Tăng số lượng"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="bb-cart-item__remove"
                        disabled={isUpdating}
                        onClick={() => removeItem(it.id)}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                  <div className="bb-cart-item__total">
                    {lineTotal.toLocaleString("vi-VN")} đ
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bb-cart__summary">
            <div className="bb-cart__summary-row">
              <span>Tạm tính ({cart.items.length} sản phẩm)</span>
              <strong>{total.toLocaleString("vi-VN")} đ</strong>
            </div>
            <p className="bb-cart__summary-note">Phí vận chuyển sẽ được tính ở bước thanh toán.</p>
            <Link to="/checkout" className="bb-btn-primary bb-cart__checkout-btn">
              Thanh toán
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
