import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";

function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      axios.get(`${API_BASE}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
      axios.get(`${API_BASE}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } }),
    ])
      .then(([statsRes, ordersRes]) => {
        setStats(statsRes.data);
        setOrders(ordersRes.data.slice(0, 10));
      })
      .catch(() => setStats({ ordersCount: 0, productsCount: 0, usersCount: 0, revenue: 0 }))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <div className="bb-admin__loading">Đang tải...</div>;
  }

  return (
    <>
      <h1>Tổng quan</h1>
      <div className="bb-admin__cards">
        <div className="bb-admin__card">
          <div className="bb-admin__card-title">Đơn hàng</div>
          <div className="bb-admin__card-value">{stats?.ordersCount ?? 0}</div>
        </div>
        <div className="bb-admin__card">
          <div className="bb-admin__card-title">Sản phẩm</div>
          <div className="bb-admin__card-value">{stats?.productsCount ?? 0}</div>
        </div>
        <div className="bb-admin__card">
          <div className="bb-admin__card-title">Thành viên</div>
          <div className="bb-admin__card-value">{stats?.usersCount ?? 0}</div>
        </div>
        <div className="bb-admin__card">
          <div className="bb-admin__card-title">Doanh thu (đã thanh toán)</div>
          <div className="bb-admin__card-value bb-admin__card-value--revenue">
            {(stats?.revenue ?? 0).toLocaleString("vi-VN")} đ
          </div>
        </div>
      </div>
      <section>
        <h2 style={{ fontSize: "1.125rem", marginBottom: "0.75rem" }}>Đơn hàng gần đây</h2>
        {orders.length === 0 ? (
          <p className="bb-admin__empty">Chưa có đơn hàng nào.</p>
        ) : (
          <div className="bb-admin__table-wrap">
            <table className="bb-admin__table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Ngày đặt</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.user_name}</td>
                    <td>{Number(o.total_price).toLocaleString("vi-VN")} đ</td>
                    <td>
                      <span className={`bb-admin__status bb-admin__status--${o.status}`}>
                        {o.status === "pending" && "Chờ xử lý"}
                        {o.status === "paid" && "Đã thanh toán"}
                        {o.status === "shipped" && "Đang giao"}
                        {o.status === "completed" && "Hoàn thành"}
                        {o.status === "cancelled" && "Đã hủy"}
                      </span>
                    </td>
                    <td>{new Date(o.created_at).toLocaleDateString("vi-VN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {orders.length > 0 && (
          <p style={{ marginTop: "0.75rem" }}>
            <Link to="/admin/orders">Xem tất cả đơn hàng →</Link>
          </p>
        )}
      </section>
    </>
  );
}

export default AdminDashboard;
