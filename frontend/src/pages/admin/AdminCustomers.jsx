import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";

const ROLE_LABELS = { 1: "Khách hàng", 2: "Admin" };
const STATUS_LABELS = {
  pending: "Chờ xử lý",
  paid: "Đã thanh toán",
  shipped: "Đang giao",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

function AdminCustomers() {
  const { token, user: currentUser } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  // Detail modal
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Edit modal
  const [editData, setEditData] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editMsg, setEditMsg] = useState("");

  // Delete / role
  const [actionLoading, setActionLoading] = useState(null);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchCustomers = () => {
    if (!token) return;
    axios
      .get(`${API_BASE}/admin/customers`, { headers })
      .then((res) => setCustomers(res.data))
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, [token]);

  // Fetch detail
  useEffect(() => {
    if (!detailId || !token) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    axios
      .get(`${API_BASE}/admin/customers/${detailId}`, { headers })
      .then((res) => setDetail(res.data))
      .catch(() => setDetail(null))
      .finally(() => setDetailLoading(false));
  }, [detailId, token]);

  // Filter + search
  const filtered = customers.filter((c) => {
    if (filterRole !== "all" && String(c.role_id) !== filterRole) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.includes(q) ||
        String(c.id) === q
      );
    }
    return true;
  });

  // Edit handlers
  const openEdit = (cust) => {
    setEditData({ id: cust.id, name: cust.name, email: cust.email, phone: cust.phone || "" });
    setEditMsg("");
  };
  const saveEdit = async () => {
    if (!editData) return;
    setEditSaving(true);
    setEditMsg("");
    try {
      await axios.put(`${API_BASE}/admin/customers/${editData.id}`, editData, { headers });
      setEditMsg("✓ Đã cập nhật");
      fetchCustomers();
      setTimeout(() => setEditData(null), 800);
    } catch (err) {
      setEditMsg(err.response?.data?.message || "Lỗi cập nhật");
    }
    setEditSaving(false);
  };

  // Role change
  const changeRole = async (userId, newRoleId) => {
    setActionLoading(userId);
    try {
      await axios.put(`${API_BASE}/admin/customers/${userId}/role`, { role_id: newRoleId }, { headers });
      fetchCustomers();
      if (detail && detail.id === userId) {
        setDetail((d) => (d ? { ...d, role_id: newRoleId, role_name: ROLE_LABELS[newRoleId] } : null));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi thay đổi vai trò");
    }
    setActionLoading(null);
  };

  // Delete
  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Bạn chắc chắn muốn xóa khách hàng "${userName}"?`)) return;
    setActionLoading(userId);
    try {
      await axios.delete(`${API_BASE}/admin/customers/${userId}`, { headers });
      fetchCustomers();
      if (detailId === userId) setDetailId(null);
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi xóa khách hàng");
    }
    setActionLoading(null);
  };

  if (loading) {
    return <div className="bb-admin__loading">Đang tải...</div>;
  }

  return (
    <>
      <h1>Quản lý khách hàng</h1>

      {/* Toolbar */}
      <div className="bb-admin-cust__toolbar">
        <div className="bb-admin-cust__search-wrap">
          <span className="bb-admin-cust__search-icon">🔍</span>
          <input
            type="text"
            className="bb-admin__input bb-admin-cust__search"
            placeholder="Tìm theo tên, email, SĐT, mã KH..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="bb-admin__select bb-admin-cust__filter"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="all">Tất cả vai trò</option>
          <option value="1">Khách hàng</option>
          <option value="2">Admin</option>
        </select>
        <span className="bb-admin-cust__count">
          {filtered.length} / {customers.length} thành viên
        </span>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <p className="bb-admin__empty">
          {search || filterRole !== "all" ? "Không tìm thấy khách hàng phù hợp." : "Chưa có khách hàng nào."}
        </p>
      ) : (
        <div className="bb-admin__table-wrap">
          <table className="bb-admin__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>SĐT</th>
                <th>Vai trò</th>
                <th>Đơn hàng</th>
                <th>Tổng chi tiêu</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <button
                      type="button"
                      className="bb-admin__link-btn"
                      onClick={() => setDetailId(detailId === c.id ? null : c.id)}
                    >
                      #{c.id}
                    </button>
                  </td>
                  <td className="bb-admin-cust__name">{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone || "—"}</td>
                  <td>
                    <span className={`bb-admin-cust__role bb-admin-cust__role--${c.role_id === 2 ? "admin" : "customer"}`}>
                      {ROLE_LABELS[c.role_id] || "—"}
                    </span>
                  </td>
                  <td className="bb-admin-cust__center">{Number(c.orders_count)}</td>
                  <td>{Number(c.total_spent).toLocaleString("vi-VN")} đ</td>
                  <td>{new Date(c.created_at).toLocaleDateString("vi-VN")}</td>
                  <td>
                    <div className="bb-admin-cust__actions">
                      <button
                        type="button"
                        className="bb-admin__btn-sm"
                        onClick={() => openEdit(c)}
                        title="Sửa"
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        className="bb-admin__btn-sm"
                        onClick={() => changeRole(c.id, c.role_id === 2 ? 1 : 2)}
                        disabled={actionLoading === c.id || c.id === currentUser?.id}
                        title={c.role_id === 2 ? "Hạ xuống khách hàng" : "Nâng lên admin"}
                      >
                        {c.role_id === 2 ? "👤" : "🛡️"}
                      </button>
                      <button
                        type="button"
                        className="bb-admin__btn-sm bb-admin__btn-sm--danger"
                        onClick={() => handleDelete(c.id, c.name)}
                        disabled={actionLoading === c.id || c.id === currentUser?.id}
                        title="Xóa"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {detailId && (
        <div className="bb-admin__modal" onClick={() => setDetailId(null)}>
          <div className="bb-admin__modal-content bb-admin__modal-content--wide" onClick={(e) => e.stopPropagation()}>
            {detailLoading ? (
              <div className="bb-admin__loading">Đang tải...</div>
            ) : detail ? (
              <>
                <h3>Chi tiết khách hàng #{detail.id}</h3>
                <div className="bb-admin-cust__detail-grid">
                  <div className="bb-admin-cust__detail-info">
                    <p><strong>Họ tên:</strong> {detail.name}</p>
                    <p><strong>Email:</strong> {detail.email}</p>
                    <p><strong>SĐT:</strong> {detail.phone || "—"}</p>
                    <p>
                      <strong>Vai trò:</strong>{" "}
                      <span className={`bb-admin-cust__role bb-admin-cust__role--${detail.role_id === 2 ? "admin" : "customer"}`}>
                        {ROLE_LABELS[detail.role_id]}
                      </span>
                    </p>
                    <p><strong>Ngày tạo:</strong> {new Date(detail.created_at).toLocaleString("vi-VN")}</p>
                  </div>
                </div>

                {/* Addresses */}
                {detail.addresses?.length > 0 && (
                  <div className="bb-admin-cust__section">
                    <h4>📍 Địa chỉ ({detail.addresses.length})</h4>
                    <div className="bb-admin-cust__addr-list">
                      {detail.addresses.map((a) => (
                        <div key={a.id} className={`bb-admin-cust__addr-card ${a.is_default ? "bb-admin-cust__addr-card--default" : ""}`}>
                          <p className="bb-admin-cust__addr-name">
                            {a.full_name} · {a.phone}
                            {a.is_default ? <span className="bb-admin-cust__addr-badge">Mặc định</span> : null}
                          </p>
                          <p className="bb-admin-cust__addr-line">
                            {a.address_line}, {a.ward && `${a.ward}, `}{a.district && `${a.district}, `}{a.city}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Orders */}
                <div className="bb-admin-cust__section">
                  <h4>📦 Đơn hàng ({detail.orders?.length || 0})</h4>
                  {detail.orders?.length > 0 ? (
                    <table className="bb-admin__table" style={{ marginTop: "0.5rem" }}>
                      <thead>
                        <tr>
                          <th>Mã đơn</th>
                          <th>Tổng tiền</th>
                          <th>Thanh toán</th>
                          <th>Trạng thái</th>
                          <th>Ngày đặt</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.orders.map((o) => (
                          <tr key={o.id}>
                            <td>#{o.id}</td>
                            <td>{Number(o.total_price).toLocaleString("vi-VN")} đ</td>
                            <td>{o.payment_method || "—"}</td>
                            <td>
                              <span className={`bb-admin__status bb-admin__status--${o.status}`}>
                                {STATUS_LABELS[o.status] || o.status}
                              </span>
                            </td>
                            <td>{new Date(o.created_at).toLocaleDateString("vi-VN")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="bb-admin-cust__no-data">Chưa có đơn hàng</p>
                  )}
                </div>

                <button type="button" className="bb-btn-primary" style={{ marginTop: "1rem" }} onClick={() => setDetailId(null)}>
                  Đóng
                </button>
              </>
            ) : (
              <p>Không tìm thấy khách hàng.</p>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editData && (
        <div className="bb-admin__modal" onClick={() => setEditData(null)}>
          <div className="bb-admin__modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Sửa khách hàng #{editData.id}</h3>
            <div className="bb-admin__form-group">
              <label>Họ tên</label>
              <input
                className="bb-admin__input"
                value={editData.name}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              />
            </div>
            <div className="bb-admin__form-group">
              <label>Email</label>
              <input
                className="bb-admin__input"
                type="email"
                value={editData.email}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              />
            </div>
            <div className="bb-admin__form-group">
              <label>Số điện thoại</label>
              <input
                className="bb-admin__input"
                value={editData.phone}
                onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
              />
            </div>
            {editMsg && (
              <p className={`bb-admin__form-msg ${editMsg.startsWith("✓") ? "" : "bb-admin__form-msg--error"}`}>
                {editMsg}
              </p>
            )}
            <div className="bb-admin__form-actions">
              <button type="button" className="bb-btn-primary" onClick={saveEdit} disabled={editSaving}>
                {editSaving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
              <button type="button" className="bb-admin__btn-sm" onClick={() => setEditData(null)}>
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminCustomers;
