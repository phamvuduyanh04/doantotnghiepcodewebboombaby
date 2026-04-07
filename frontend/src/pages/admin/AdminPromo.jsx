import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";

function AdminPromo() {
  const { token } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    code: "",
    discount_type: "fixed",
    discount_value: "",
    min_order_amount: "",
    max_uses: "",
    start_date: "",
    end_date: "",
    is_active: true,
    description: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchList = () => {
    if (!token) return;
    axios
      .get(`${API_BASE}/admin/promo`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setList(res.data))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, [token]);

  const openAdd = () => {
    setForm({
      code: "",
      discount_type: "fixed",
      discount_value: "",
      min_order_amount: "",
      max_uses: "",
      start_date: "",
      end_date: "",
      is_active: true,
      description: "",
    });
    setModal("add");
    setMessage("");
  };

  const openEdit = (row) => {
    setForm({
      code: row.code,
      discount_type: row.discount_type,
      discount_value: row.discount_value,
      min_order_amount: row.min_order_amount ?? "",
      max_uses: row.max_uses ?? "",
      start_date: row.start_date ? row.start_date.slice(0, 16) : "",
      end_date: row.end_date ? row.end_date.slice(0, 16) : "",
      is_active: !!row.is_active,
      description: row.description ?? "",
    });
    setModal(row.id);
    setMessage("");
  };

  const closeModal = () => {
    setModal(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const payload = {
      code: form.code.trim(),
      discount_type: form.discount_type,
      discount_value: form.discount_value ? Number(form.discount_value) : 0,
      min_order_amount: form.min_order_amount ? Number(form.min_order_amount) : null,
      max_uses: form.max_uses ? Number(form.max_uses) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      is_active: form.is_active,
      description: form.description.trim() || null,
    };
    try {
      if (modal === "add") {
        await axios.post(`${API_BASE}/admin/promo`, payload, { headers: { Authorization: `Bearer ${token}` } });
        setMessage("Đã thêm mã.");
      } else {
        await axios.put(`${API_BASE}/admin/promo/${modal}`, payload, { headers: { Authorization: `Bearer ${token}` } });
        setMessage("Đã cập nhật.");
      }
      fetchList();
      setTimeout(closeModal, 1000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Lỗi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa mã giảm giá này?")) return;
    try {
      await axios.delete(`${API_BASE}/admin/promo/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchList();
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi xóa");
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString("vi-VN") : "—");

  if (loading) {
    return <div className="bb-admin__loading">Đang tải...</div>;
  }

  return (
    <>
      <h1>Quản lý mã giảm giá</h1>
      <div className="bb-admin__toolbar">
        <button type="button" className="bb-btn-primary bb-admin__btn-sm" onClick={openAdd}>
          + Thêm mã
        </button>
      </div>
      {list.length === 0 ? (
        <p className="bb-admin__empty">Chưa có mã giảm giá nào.</p>
      ) : (
        <div className="bb-admin__table-wrap">
          <table className="bb-admin__table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Loại</th>
                <th>Giá trị</th>
                <th>Đơn tối thiểu</th>
                <th>Đã dùng</th>
                <th>Hiệu lực</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.code}</strong></td>
                  <td>{row.discount_type === "percent" ? "%" : "VNĐ"}</td>
                  <td>
                    {row.discount_type === "percent"
                      ? `${row.discount_value}%`
                      : `${Number(row.discount_value).toLocaleString("vi-VN")}₫`}
                  </td>
                  <td>{row.min_order_amount ? Number(row.min_order_amount).toLocaleString("vi-VN") + "₫" : "—"}</td>
                  <td>{row.used_count}{row.max_uses != null ? ` / ${row.max_uses}` : ""}</td>
                  <td>{formatDate(row.start_date)} → {formatDate(row.end_date)}</td>
                  <td>
                    <span className={`bb-admin__status ${row.is_active ? "bb-admin__status--completed" : "bb-admin__status--cancelled"}`}>
                      {row.is_active ? "Đang dùng" : "Tắt"}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="bb-admin__btn-sm" onClick={() => openEdit(row)}>Sửa</button>
                    {" "}
                    <button type="button" className="bb-admin__btn-sm bb-admin__btn-sm--danger" onClick={() => handleDelete(row.id)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="bb-admin__modal" onClick={closeModal}>
          <div className="bb-admin__modal-content bb-admin__modal-content--wide" onClick={(e) => e.stopPropagation()}>
            <h3>{modal === "add" ? "Thêm mã giảm giá" : "Sửa mã giảm giá"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Mã *</label>
                  <input
                    type="text"
                    className="bb-admin__input"
                    value={form.code}
                    onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="VD: GIAM50K"
                    required
                    disabled={modal !== "add"}
                  />
                </div>
                <div className="bb-admin__form-group">
                  <label>Loại giảm *</label>
                  <select
                    className="bb-admin__input"
                    value={form.discount_type}
                    onChange={(e) => setForm((f) => ({ ...f, discount_type: e.target.value }))}
                  >
                    <option value="fixed">Giảm theo số tiền (VNĐ)</option>
                    <option value="percent">Giảm theo %</option>
                  </select>
                </div>
              </div>
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Giá trị giảm *</label>
                  <input
                    type="number"
                    min={0}
                    step={form.discount_type === "percent" ? 1 : 1000}
                    className="bb-admin__input"
                    value={form.discount_value}
                    onChange={(e) => setForm((f) => ({ ...f, discount_value: e.target.value }))}
                    placeholder={form.discount_type === "percent" ? "10" : "50000"}
                    required
                  />
                </div>
                <div className="bb-admin__form-group">
                  <label>Đơn tối thiểu (₫)</label>
                  <input
                    type="number"
                    min={0}
                    className="bb-admin__input"
                    value={form.min_order_amount}
                    onChange={(e) => setForm((f) => ({ ...f, min_order_amount: e.target.value }))}
                    placeholder="Không bắt buộc"
                  />
                </div>
              </div>
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Số lượt dùng tối đa</label>
                  <input
                    type="number"
                    min={0}
                    className="bb-admin__input"
                    value={form.max_uses}
                    onChange={(e) => setForm((f) => ({ ...f, max_uses: e.target.value }))}
                    placeholder="Để trống = không giới hạn"
                  />
                </div>
                <div className="bb-admin__form-group">
                  <label>Trạng thái</label>
                  <label className="bb-admin__checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                    />
                    Đang áp dụng
                  </label>
                </div>
              </div>
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Ngày bắt đầu</label>
                  <input
                    type="datetime-local"
                    className="bb-admin__input"
                    value={form.start_date}
                    onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                  />
                </div>
                <div className="bb-admin__form-group">
                  <label>Ngày kết thúc</label>
                  <input
                    type="datetime-local"
                    className="bb-admin__input"
                    value={form.end_date}
                    onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                  />
                </div>
              </div>
              <div className="bb-admin__form-group">
                <label>Mô tả</label>
                <input
                  type="text"
                  className="bb-admin__input"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="VD: Giảm 50k cho đơn từ 300k"
                />
              </div>
              {message && <p className="bb-admin__form-msg">{message}</p>}
              <div className="bb-admin__form-actions">
                <button type="button" className="bb-admin__btn-sm" onClick={closeModal} disabled={saving}>Hủy</button>
                <button type="submit" className="bb-btn-primary" disabled={saving}>{saving ? "Đang lưu..." : "Lưu"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminPromo;
