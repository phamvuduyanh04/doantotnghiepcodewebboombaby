import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import "./Profile.css";

function Profile() {
  const API_BASE = "http://localhost:5000/api";
  const { user, token, initialized, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("info");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const [orderDetail, setOrderDetail] = useState(null);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);
  const [orderDetailError, setOrderDetailError] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwNew2, setPwNew2] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    if (!initialized) return;
    if (!user) navigate("/login", { state: { returnTo: "/profile" } });
  }, [initialized, user, navigate]);

  if (!initialized) {
    return (
      <div className="bb-profile">
        <div className="bb-profile__empty">
          <p>Đang kiểm tra tài khoản...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bb-profile">
        <div className="bb-profile__empty">
          <p>Bạn cần đăng nhập để xem profile.</p>
          <Link to="/login" className="bb-btn-primary">
            Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  const fetchOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const res = await axios.get(`${API_BASE}/orders`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setOrdersError(err.response?.data?.message || "Không thể tải đơn hàng");
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "orders") return;
    if (!orders.length && !ordersLoading) fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const statusChip = useMemo(() => {
    return {
      pending: "var(--bb-pink)",
      paid: "#2e7d32",
      shipped: "#0288d1",
      completed: "#2e7d32",
      cancelled: "#c62828",
    };
  }, []);

  const loadOrderDetail = async (orderId) => {
    setExpandedOrderId(String(orderId));
    setOrderDetail(null);
    setOrderDetailError("");
    setOrderDetailLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/orders/${orderId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setOrderDetail(res.data || null);
    } catch (err) {
      setOrderDetailError(err.response?.data?.message || "Không thể tải chi tiết đơn");
    } finally {
      setOrderDetailLoading(false);
    }
  };

  const submitChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwError("");

    if (!pwCurrent || !pwNew || !pwNew2) {
      setPwError("Vui lòng nhập đầy đủ thông tin.");
      return;
    }
    if (pwNew.length < 6) {
      setPwError("Mật khẩu mới tối thiểu 6 ký tự.");
      return;
    }
    if (pwNew !== pwNew2) {
      setPwError("Mật khẩu nhập lại không khớp.");
      return;
    }
    setPwLoading(true);
    try {
      await axios.post(
        `${API_BASE}/auth/change-password`,
        { currentPassword: pwCurrent, newPassword: pwNew },
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      setPwMsg("Đổi mật khẩu thành công.");
      setPwCurrent("");
      setPwNew("");
      setPwNew2("");
    } catch (err) {
      setPwError(err.response?.data?.message || "Đổi mật khẩu thất bại.");
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="bb-profile">
      <div className="bb-profile__head">
        <h1>Tài khoản</h1>
        <p>Quản lý thông tin cá nhân và theo dõi mua hàng.</p>
      </div>

      <div className="bb-profile__tabs">
        <button
          type="button"
          className={`bb-profile__tab ${activeTab === "info" ? "bb-profile__tab--active" : ""}`}
          onClick={() => setActiveTab("info")}
        >
          Thông tin
        </button>
        <button
          type="button"
          className={`bb-profile__tab ${activeTab === "orders" ? "bb-profile__tab--active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Đơn hàng
        </button>
        <button
          type="button"
          className={`bb-profile__tab ${activeTab === "security" ? "bb-profile__tab--active" : ""}`}
          onClick={() => setActiveTab("security")}
        >
          Đổi mật khẩu
        </button>
      </div>

      {activeTab === "info" ? (
        <div className="bb-profile__grid">
          <section className="bb-profile__card">
            <h2>Thông tin tài khoản</h2>
            <div className="bb-profile__rows">
              <div className="bb-profile__row">
                <span>Họ tên</span>
                <strong>{user.name || "—"}</strong>
              </div>
              <div className="bb-profile__row">
                <span>Email</span>
                <strong>{user.email || "—"}</strong>
              </div>
              <div className="bb-profile__row">
                <span>Số điện thoại</span>
                <strong>{user.phone || "—"}</strong>
              </div>
              <div className="bb-profile__row">
                <span>Vai trò</span>
                <strong>{Number(user.role_id) === 2 ? "Admin" : "Khách hàng"}</strong>
              </div>
            </div>
          </section>

          <section className="bb-profile__card">
            <h2>Truy cập nhanh</h2>
            <div className="bb-profile__actions">
              <Link to="/cart" className="bb-profile__link">Giỏ hàng</Link>
              <Link to="/checkout" className="bb-profile__link">Thanh toán</Link>
              {Number(user.role_id) === 2 ? (
                <Link to="/admin" className="bb-profile__link">Trang quản trị</Link>
              ) : null}
              <button type="button" className="bb-profile__logout" onClick={logout}>
                Đăng xuất
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === "orders" ? (
        <section className="bb-profile__card bb-profile__section">
          <h2>Đơn hàng của bạn</h2>
          {ordersLoading ? <p className="bb-profile__muted">Đang tải...</p> : null}
          {ordersError ? <p className="bb-profile__error">{ordersError}</p> : null}
          {!ordersLoading && !ordersError && orders.length === 0 ? (
            <p className="bb-profile__muted">Bạn chưa có đơn hàng.</p>
          ) : null}

          <div className="bb-profile__orders">
            {orders.map((o) => {
              const isOpen = expandedOrderId != null && String(expandedOrderId) === String(o.id);
              const chipColor = statusChip[String(o.status)] || "var(--bb-text-muted)";
              return (
                <div key={o.id} className="bb-profile__order">
                  <div className="bb-profile__order-head">
                    <div className="bb-profile__order-left">
                      <div className="bb-profile__order-id"># {o.id}</div>
                      <div className="bb-profile__order-date">{new Date(o.created_at).toLocaleString("vi-VN")}</div>
                    </div>
                    <div className="bb-profile__order-right">
                      <span className="bb-profile__order-chip" style={{ background: "rgba(0,0,0,0.04)", borderColor: "var(--bb-border-light)", color: chipColor }}>
                        {o.status}
                      </span>
                      <div className="bb-profile__order-total">{Number(o.total_price).toLocaleString("vi-VN")} đ</div>
                      <button
                        type="button"
                        className="bb-profile__order-btn"
                        onClick={() => (isOpen ? setExpandedOrderId(null) : loadOrderDetail(o.id))}
                      >
                        {isOpen ? "Ẩn" : "Xem chi tiết"}
                      </button>
                    </div>
                  </div>

                  {isOpen ? (
                    <div className="bb-profile__order-body">
                      {orderDetailLoading ? <p className="bb-profile__muted">Đang tải chi tiết...</p> : null}
                      {orderDetailError ? <p className="bb-profile__error">{orderDetailError}</p> : null}
                      {orderDetail && orderDetail.order && String(orderDetail.order.id) === String(o.id) ? (
                        <div className="bb-profile__order-items">
                          {orderDetail.items.map((it, idx) => (
                            <div key={`${it.product_id}-${idx}`} className="bb-profile__order-item">
                              <div className="bb-profile__order-item-name">{it.product_name}</div>
                              <div className="bb-profile__order-item-meta">
                                Size: {it.size_label || "Free size"} · SL: {it.quantity}
                              </div>
                              <div className="bb-profile__order-item-price">{Number(it.unit_price).toLocaleString("vi-VN")} đ</div>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {activeTab === "security" ? (
        <section className="bb-profile__card bb-profile__section">
          <h2>Đổi mật khẩu</h2>
          <form className="bb-profile__pw-form" onSubmit={submitChangePassword}>
            <label className="bb-profile__pw-label">
              Mật khẩu hiện tại
              <input
                type="password"
                value={pwCurrent}
                onChange={(e) => setPwCurrent(e.target.value)}
                className="bb-profile__pw-input"
                required
              />
            </label>
            <label className="bb-profile__pw-label">
              Mật khẩu mới
              <input
                type="password"
                value={pwNew}
                onChange={(e) => setPwNew(e.target.value)}
                className="bb-profile__pw-input"
                required
              />
            </label>
            <label className="bb-profile__pw-label">
              Nhập lại mật khẩu mới
              <input
                type="password"
                value={pwNew2}
                onChange={(e) => setPwNew2(e.target.value)}
                className="bb-profile__pw-input"
                required
              />
            </label>

            {pwError ? <p className="bb-profile__error">{pwError}</p> : null}
            {pwMsg ? <p className="bb-profile__success">{pwMsg}</p> : null}

            <button type="submit" className="bb-btn-primary" disabled={pwLoading}>
              {pwLoading ? "Đang đổi..." : "Xác nhận đổi mật khẩu"}
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}

export default Profile;

