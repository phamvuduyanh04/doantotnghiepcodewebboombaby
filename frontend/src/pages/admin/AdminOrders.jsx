import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";
const STATUS_LABELS = {
  pending: "Chờ xử lý",
  paid: "Đã thanh toán",
  shipped: "Đang giao",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);

  const fetchOrders = () => {
    if (!token) return;
    axios
      .get(`${API_BASE}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  useEffect(() => {
    if (!detailId || !token) {
      setDetail(null);
      return;
    }
    axios
      .get(`${API_BASE}/admin/orders/${detailId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setDetail(res.data))
      .catch(() => setDetail(null));
  }, [detailId, token]);

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await axios.put(
        `${API_BASE}/admin/orders/${orderId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchOrders();
      if (detailId === orderId) setDetail((d) => (d ? { ...d, status } : null));
    } catch {
      setUpdating(null);
    }
    setUpdating(null);
  };

  const markAsPaid = async (orderId) => {
    setUpdating(orderId);
    try {
      await axios.put(
        `${API_BASE}/admin/orders/${orderId}/payment`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchOrders();
      if (detailId === orderId) {
        setDetail((d) =>
          d
            ? {
                ...d,
                status: "paid",
                payment: d.payment ? { ...d.payment, status: "success" } : { status: "success" },
              }
            : null
        );
      }
    } catch {
      setUpdating(null);
    }
    setUpdating(null);
  };

  if (loading) {
    return <div className="bb-admin__loading">Đang tải...</div>;
  }

  return (
    <>
      <h1>Quản lý đơn hàng</h1>
      {orders.length === 0 ? (
        <p className="bb-admin__empty">Chưa có đơn hàng nào.</p>
      ) : (
        <div className="bb-admin__table-wrap">
          <table className="bb-admin__table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Thanh toán</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <button
                      type="button"
                      className="bb-admin__link-btn"
                      onClick={() => setDetailId(detailId === o.id ? null : o.id)}
                    >
                      #{o.id}
                    </button>
                  </td>
                  <td>{o.user_name}</td>
                  <td>{o.payment ? `${o.payment.method} · ${o.payment.payment_status}` : "—"}</td>
                  <td>{Number(o.total_price).toLocaleString("vi-VN")} đ</td>
                  <td>
                    <span className={`bb-admin__status bb-admin__status--${o.status}`}>
                      {STATUS_LABELS[o.status] || o.status}
                    </span>
                  </td>
                  <td>{new Date(o.created_at).toLocaleDateString("vi-VN")}</td>
                  <td>
                    <select
                      className="bb-admin__select"
                      value={o.status}
                      disabled={updating === o.id}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                    >
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="bb-admin__modal" onClick={() => setDetailId(null)}>
          <div className="bb-admin__modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Chi tiết đơn #{detail.id}</h3>
            <p><strong>Khách hàng:</strong> {detail.user_name} · {detail.email} · {detail.phone}</p>
            <p><strong>Tổng tiền:</strong> {Number(detail.total_price).toLocaleString("vi-VN")} đ</p>
            <p><strong>Trạng thái:</strong> {STATUS_LABELS[detail.status]}</p>
            {detail.payment && (
              <p>
                <strong>Thanh toán:</strong> {detail.payment.method} · {detail.payment.status}
                {detail.payment.status !== "success" && (
                  <button
                    type="button"
                    className="bb-btn-primary bb-admin__btn-inline"
                    onClick={() => markAsPaid(detail.id)}
                    disabled={updating === detail.id}
                  >
                    Đánh dấu đã thanh toán
                  </button>
                )}
              </p>
            )}
            <table className="bb-admin__table" style={{ marginTop: "1rem" }}>
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Size</th>
                  <th>SL</th>
                  <th>Đơn giá</th>
                </tr>
              </thead>
              <tbody>
                {detail.items?.map((it, i) => (
                  <tr key={i}>
                    <td>{it.product_name}</td>
                    <td>{it.size_label || "—"}</td>
                    <td>{it.quantity}</td>
                    <td>{Number(it.unit_price).toLocaleString("vi-VN")} đ</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button type="button" className="bb-btn-primary" style={{ marginTop: "1rem" }} onClick={() => setDetailId(null)}>
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminOrders;
