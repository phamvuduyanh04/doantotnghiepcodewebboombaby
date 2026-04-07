import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { KitNapas } from "@kitmodule/kitnapas";
import axios from "axios";
import { getProductImageUrl } from "../config/productImages.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Checkout.css";

const API_BASE = "http://localhost:5000/api";

const PAYMENT_ICONS = { cod: "💵", bank: "🏦", momo: "📱" };

const SHIPPING_FEE = 25000;
const FREE_SHIP_MIN = 500000;

function getImageUrl(item) {
  const url = getProductImageUrl({ id: item.product_id, image: item.main_image, main_image: item.main_image });
  if (url) return url;
  return "/images/placeholder.svg";
}

function Checkout() {
  const { user, token } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [ordering, setOrdering] = useState(false);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [promoChecking, setPromoChecking] = useState(false);
  const [shipping, setShipping] = useState({
    fullName: user?.name || "",
    phone: "",
    email: user?.email || "",
    address: "",
    city: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { returnTo: "/checkout" } });
      return;
    }
    if (!token) return;
    setLoading(true);
    Promise.all([
      axios.get(`${API_BASE}/cart`, { headers: { Authorization: `Bearer ${token}` } }),
      axios.get(`${API_BASE}/payment-methods`),
    ])
      .then(([cartRes, methodsRes]) => {
        setCart(cartRes.data);
        const methods = methodsRes.data || [];
        setPaymentMethods(methods);
        if (methods.length && !methods.some((m) => m.code === paymentMethod)) {
          setPaymentMethod(methods[0].code);
        }
      })
      .catch(() => setCart({ items: [] }))
      .finally(() => setLoading(false));
  }, [user, token, navigate]);

  useEffect(() => {
    if (user) {
      setShipping((s) => ({ ...s, fullName: user.name || "", email: user.email || "" }));
    }
  }, [user]);

  const subtotal = cart.items?.reduce((sum, it) => sum + Number(it.unit_price) * it.quantity, 0) || 0;
  const shippingFee = subtotal >= FREE_SHIP_MIN ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const isShippingValid =
    Boolean(String(shipping.fullName || "").trim()) &&
    Boolean(String(shipping.phone || "").trim()) &&
    Boolean(String(shipping.email || "").trim()) &&
    Boolean(String(shipping.address || "").trim()) &&
    Boolean(String(shipping.city || "").trim());

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    const code = promoCode.trim();
    if (!code) return;
    setPromoError("");
    setPromoChecking(true);
    try {
      const res = await axios.post(`${API_BASE}/promo/validate`, {
        code,
        subtotal,
      });
      if (res.data.valid) {
        setDiscount(res.data.discount);
        setPromoApplied(true);
        setPromoError("");
      } else {
        setDiscount(0);
        setPromoApplied(false);
        setPromoError(res.data.message || "Mã không hợp lệ");
      }
    } catch (err) {
      setDiscount(0);
      setPromoApplied(false);
      setPromoError("Không thể kiểm tra mã. Thử lại sau.");
    } finally {
      setPromoChecking(false);
    }
  };

  const handleOrder = async () => {
    if (!cart.items?.length) {
      setMessage("Giỏ hàng trống. Vui lòng thêm sản phẩm.");
      return;
    }
    if (!isShippingValid) {
      setMessage("Vui lòng nhập đầy đủ thông tin giao hàng (họ tên, SĐT, email, địa chỉ) trước khi đặt hàng.");
      return;
    }
    const apiMethod = paymentMethod || "cod";
    setMessage("");
    setOrdering(true);
    try {
      const res = await axios.post(
        `${API_BASE}/orders`,
        {
          addressId: null,
          paymentMethod: apiMethod,
          discountAmount: discount,
          promoCode: promoApplied && promoCode.trim() ? promoCode.trim() : null,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrderId(res.data.id);
      setMessage(`Đặt hàng thành công. Mã đơn: #${res.data.id}`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Đặt hàng thất bại. Vui lòng thử lại.");
    } finally {
      setOrdering(false);
    }
  };

  if (!user) return null;
  if (loading) {
    return (
      <div className="bb-checkout-page">
        <div className="bb-checkout__loading">Đang tải...</div>
      </div>
    );
  }
  if (!cart.items?.length && !orderId) {
    return (
      <div className="bb-checkout-page">
        <div className="bb-checkout__empty">
          <p>Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.</p>
          <Link to="/products" className="bb-btn-primary">Mua sắm</Link>
        </div>
      </div>
    );
  }

  if (orderId) {
    return (
      <div className="bb-checkout-page">
        <div className="bb-checkout__success">
          <div className="bb-checkout__success-icon">✓</div>
          <p>{message}</p>
          <Link to="/" className="bb-btn-primary">Về trang chủ</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bb-checkout-page">
      <div className="bb-checkout__login-bar">
        <span>Đăng nhập để mua hàng tiện lợi và nhận nhiều ưu đãi hơn nữa</span>
        <span className="bb-checkout__user">Xin chào, {user.name}</span>
      </div>

      <div className="bb-checkout__grid">
        {/* Cột trái */}
        <div className="bb-checkout__left">
          <div className="bb-checkout__card">
            <h2 className="bb-checkout__card-title">Thông tin giao hàng</h2>
            <div className="bb-checkout__form">
              <input
                type="text"
                className="bb-checkout__input"
                placeholder="Nhập họ và tên"
                value={shipping.fullName}
                onChange={(e) => setShipping((s) => ({ ...s, fullName: e.target.value }))}
              />
              <input
                type="tel"
                className="bb-checkout__input"
                placeholder="Nhập số điện thoại"
                value={shipping.phone}
                onChange={(e) => setShipping((s) => ({ ...s, phone: e.target.value }))}
              />
              <input
                type="email"
                className="bb-checkout__input"
                placeholder="Nhập email"
                value={shipping.email}
                onChange={(e) => setShipping((s) => ({ ...s, email: e.target.value }))}
              />
              <input type="text" className="bb-checkout__input" value="Vietnam" readOnly />
              <input
                type="text"
                className="bb-checkout__input"
                placeholder="Địa chỉ, tên đường"
                value={shipping.address}
                onChange={(e) => setShipping((s) => ({ ...s, address: e.target.value }))}
              />
              <input
                type="text"
                className="bb-checkout__input"
                placeholder="Tỉnh/TP, Quận/Huyện, Phường/Xã"
                value={shipping.city}
                onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))}
              />
            </div>
            {!isShippingValid && (
              <p className="bb-checkout__shipping-hint">Vui lòng điền đầy đủ họ tên, số điện thoại, email, địa chỉ và tỉnh/thành để tiếp tục thanh toán.</p>
            )}
          </div>

          <div className="bb-checkout__card">
            <h2 className="bb-checkout__card-title">Phương thức giao hàng</h2>
            <input
              type="text"
              className="bb-checkout__input"
              placeholder="Nhập địa chỉ để xem các phương thức giao hàng"
              readOnly
              value={shipping.address || shipping.city ? "Giao hàng tiêu chuẩn · 2-5 ngày" : ""}
            />
          </div>

          {showPaymentMethods && (
          <div className="bb-checkout__card">
            <h2 className="bb-checkout__card-title">Phương thức thanh toán</h2>
            <div className="bb-checkout__payment-list">
              {paymentMethods.filter((opt) => opt.code !== "vietqr").map((opt) => (
                <label key={opt.id} className="bb-checkout__payment-item">
                  <input
                    type="radio"
                    name="payment"
                    value={opt.code}
                    checked={paymentMethod === opt.code}
                    onChange={() => setPaymentMethod(opt.code)}
                  />
                  <span className="bb-checkout__payment-icon">{PAYMENT_ICONS[opt.code] || "💳"}</span>
                  <span className="bb-checkout__payment-text">{opt.name}</span>
                </label>
              ))}
            </div>
            {paymentMethod === "bank" && (() => {
              const opt = paymentMethods.find((m) => m.code === "bank");
              const c = opt?.config;
              const bin = String(c?.bankBin || "").trim();
              const accountNumber = String(c?.accountNumber || "").replace(/\s/g, "");
              const hasBankQR = bin.length === 6 && accountNumber;
              const qrImageUrl = String(c?.qrImageUrl || "").trim();
              if (!c?.accountNumber && !hasBankQR && !qrImageUrl) return null;
              const qrPayload = hasBankQR
                ? new KitNapas(bin, accountNumber)
                    .amount(String(Math.round(total)))
                    .info("Thanh toan don hang")
                    .payload()
                : null;
              return (
                <div className="bb-checkout__payment-info bb-checkout__payment-info--bank">
                  <h3 className="bb-checkout__bank-title">Chuyển khoản ngân hàng</h3>
                  <p className="bb-checkout__bank-desc">Quét mã QR bằng app ngân hàng để chuyển khoản nhanh với số tiền và thông tin đã điền sẵn.</p>
                  {!hasBankQR && !qrImageUrl ? (
                    <p className="bb-checkout__bank-no-config">Phương thức chưa được cấu hình đầy đủ (thiếu mã BIN hoặc link ảnh QR). Vui lòng chọn phương thức khác hoặc liên hệ cửa hàng.</p>
                  ) : (
                    <>
                      {c?.bankName && <p><strong>Chuyển khoản đến:</strong></p>}
                      {c?.accountNumber && <p>{c.bankName && `${c.bankName} – `}Số TK: <strong>{c.accountNumber}</strong></p>}
                      {c?.accountName && <p>Chủ TK: {c.accountName}</p>}
                      {hasBankQR && <p className="bb-checkout__qr-amount">Số tiền: <strong>{total.toLocaleString("vi-VN")}₫</strong></p>}
                      <div className="bb-checkout__bank-qr-section">
                        <div className="bb-checkout__bank-qr-header">
                          <span className="bb-checkout__bank-qr-label">Hình ảnh mã QR thanh toán</span>
                        </div>
                        <div className="bb-checkout__bank-qr-frame">
                          {qrImageUrl ? (
                            <>
                              <img src={qrImageUrl} alt="Mã QR thanh toán" className="bb-checkout__qr-img" onError={(e) => { e.target.style.display = "none"; const fallback = e.target.nextElementSibling; if (fallback) fallback.style.display = "block"; }} />
                              <span className="bb-checkout__qr-fallback" style={{ display: "none" }}>Không tải được ảnh QR</span>
                            </>
                          ) : null}
                          {!qrImageUrl && qrPayload ? <QRCodeSVG value={qrPayload} size={200} level="M" /> : null}
                        </div>
                        <p className="bb-checkout__bank-scan-hint">Quét mã bằng app ngân hàng</p>
                      </div>
                    </>
                  )}
                </div>
              );
            })()}
            {paymentMethod === "momo" && (() => {
              const opt = paymentMethods.find((m) => m.code === "momo");
              const c = opt?.config;
              const momoImageUrl = String(c?.qrImageUrl || "").trim();
              if (!c?.phoneNumber && !momoImageUrl) return null;
              const qrPayload = c?.phoneNumber ? `momo://transfer?phone=${String(c.phoneNumber).replace(/\s/g, "")}` : null;
              return (
                <div className="bb-checkout__payment-info">
                  {c?.phoneNumber && <p><strong>Ví MoMo nhận tiền:</strong> <strong>{c.phoneNumber}</strong></p>}
                  <div className="bb-checkout__momo-qr-section">
                    {momoImageUrl ? (
                      <>
                        <p className="bb-checkout__momo-qr-label">Hình ảnh thanh toán Momo</p>
                        <div className="bb-checkout__qr-wrap">
                          <img src={momoImageUrl} alt="QR thanh toán Momo" className="bb-checkout__qr-img" onError={(e) => { e.target.style.display = "none"; const fallback = e.target.nextElementSibling; if (fallback) fallback.style.display = "block"; }} />
                          <span className="bb-checkout__qr-fallback" style={{ display: "none" }}>Không tải được ảnh</span>
                        </div>
                      </>
                    ) : qrPayload ? (
                      <div className="bb-checkout__qr-wrap">
                        <QRCodeSVG value={qrPayload} size={160} level="M" />
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })()}
          </div>
          )}
        </div>

        {/* Cột phải */}
        <div className="bb-checkout__right">
          <div className="bb-checkout__card">
            <h2 className="bb-checkout__card-title">Giỏ hàng</h2>
            <ul className="bb-checkout__cart-list">
              {cart.items.map((it) => {
                const lineTotal = Number(it.unit_price) * it.quantity;
                return (
                  <li key={it.id} className="bb-checkout__cart-item">
                    <img
                      src={getImageUrl(it)}
                      alt={it.name}
                      onError={(e) => { e.target.src = "/images/placeholder.svg"; }}
                    />
                    <div className="bb-checkout__cart-item-info">
                      <span className="bb-checkout__cart-item-name">{it.name}</span>
                      <span className="bb-checkout__cart-item-variant">
                        {it.size_label ? `Size ${it.size_label}` : "Free size"}
                      </span>
                      <span className="bb-checkout__cart-item-price">
                        {Number(it.unit_price).toLocaleString("vi-VN")}₫
                      </span>
                      <span className="bb-checkout__cart-item-qty">Số lượng: {it.quantity}</span>
                    </div>
                    <span className="bb-checkout__cart-item-total">
                      {lineTotal.toLocaleString("vi-VN")}₫
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bb-checkout__card">
            <h2 className="bb-checkout__card-title">Mã khuyến mãi</h2>
            <div className="bb-checkout__promo">
              <input
                type="text"
                className="bb-checkout__input bb-checkout__promo-input"
                placeholder="Nhập mã khuyến mãi"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button
                type="button"
                className="bb-checkout__promo-btn"
                onClick={handleApplyPromo}
                disabled={promoChecking || !promoCode.trim()}
              >
                {promoChecking ? "Đang kiểm tra..." : "Áp dụng"}
              </button>
            </div>
            {promoError && <p className="bb-checkout__promo-error">{promoError}</p>}
            {promoApplied && discount > 0 && (
              <p className="bb-checkout__promo-applied">Đã giảm {discount.toLocaleString("vi-VN")}₫</p>
            )}
          </div>

          <div className="bb-checkout__card">
            <h2 className="bb-checkout__card-title">Tóm tắt đơn hàng</h2>
            <div className="bb-checkout__summary">
              <div className="bb-checkout__summary-row">
                <span>Tổng tiền hàng</span>
                <span>{subtotal.toLocaleString("vi-VN")}₫</span>
              </div>
              <div className="bb-checkout__summary-row">
                <span>Phí vận chuyển</span>
                <span>{shippingFee === 0 ? "Miễn phí" : `${shippingFee.toLocaleString("vi-VN")}₫`}</span>
              </div>
              {discount > 0 && (
                <div className="bb-checkout__summary-row bb-checkout__summary-row--discount">
                  <span>Giảm giá</span>
                  <span>-{discount.toLocaleString("vi-VN")}₫</span>
                </div>
              )}
              <div className="bb-checkout__summary-row bb-checkout__summary-row--total">
                <span>Tổng thanh toán</span>
                <strong>{total.toLocaleString("vi-VN")}₫</strong>
              </div>
            </div>
            <button
              type="button"
              className="bb-checkout__order-btn"
              onClick={
                showPaymentMethods
                  ? handleOrder
                  : () => {
                      if (!isShippingValid) {
                        setMessage("Vui lòng nhập đầy đủ thông tin giao hàng (họ tên, SĐT, email, địa chỉ) trước khi thanh toán.");
                        return;
                      }
                      setMessage("");
                      setShowPaymentMethods(true);
                    }
              }
              disabled={ordering || (!showPaymentMethods && !isShippingValid)}
            >
              {ordering ? "Đang xử lý..." : showPaymentMethods ? "Đặt hàng" : "Thanh toán"}
            </button>
            {message && <p className="bb-checkout__message">{message}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
