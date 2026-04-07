import { useEffect, useState } from "react";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import { KitNapas } from "@kitmodule/kitnapas";
import { useAuth } from "../../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";

const CODE_LABELS = { cod: "COD", bank: "Chuyển khoản", momo: "Ví MoMo" };

function AdminPaymentMethods() {
  const { token } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", config: {}, is_active: true, sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchList = () => {
    if (!token) return;
    axios
      .get(`${API_BASE}/admin/payment-methods`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setList(res.data))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, [token]);

  const openEdit = (row) => {
    setEditId(row.id);
    setForm({
      name: row.name || "",
      description: row.description || "",
      config: row.config || {},
      is_active: !!row.is_active,
      sort_order: row.sort_order ?? 0,
    });
    setMessage("");
  };

  const closeModal = () => setEditId(null);

  const updateForm = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const updateConfig = (key, value) => {
    setForm((f) => ({ ...f, config: { ...(f.config || {}), [key]: value } }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await axios.put(
        `${API_BASE}/admin/payment-methods/${editId}`,
        {
          name: form.name,
          description: form.description,
          config: form.config,
          is_active: form.is_active,
          sort_order: form.sort_order,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Đã lưu.");
      fetchList();
      setTimeout(closeModal, 1000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Lỗi");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="bb-admin__loading">Đang tải...</div>;

  return (
    <>
      <h1>Phương thức thanh toán</h1>
      <p className="bb-admin__intro">Chỉnh sửa tên và thông tin nhận tiền (số tài khoản, ví MoMo...) hiển thị cho khách.</p>
      {list.length === 0 ? (
        <p className="bb-admin__empty">Chưa có phương thức nào.</p>
      ) : (
        <div className="bb-admin__table-wrap">
          <table className="bb-admin__table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên hiển thị</th>
                <th>Thông tin nhận tiền</th>
                <th>Trạng thái</th>
                <th>Thứ tự</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id}>
                  <td><strong>{CODE_LABELS[row.code] || row.code}</strong></td>
                  <td>{row.name}</td>
                  <td className="bb-admin__config-preview">
                    {row.code === "bank" && row.config && (
                      <span>{row.config.bankName} – {row.config.accountNumber}</span>
                    )}
                    {row.code === "momo" && row.config && (
                      <span>SDT: {row.config.phoneNumber}</span>
                    )}
                    {row.code === "cod" && "—"}
                  </td>
                  <td>
                    <span className={`bb-admin__status ${row.is_active ? "bb-admin__status--completed" : "bb-admin__status--cancelled"}`}>
                      {row.is_active ? "Bật" : "Tắt"}
                    </span>
                  </td>
                  <td>{row.sort_order}</td>
                  <td>
                    <button type="button" className="bb-admin__btn-sm" onClick={() => openEdit(row)}>Sửa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editId && (
        <div className="bb-admin__modal" onClick={closeModal}>
          <div className="bb-admin__modal-content bb-admin__modal-content--wide" onClick={(e) => e.stopPropagation()}>
            <h3>Sửa phương thức thanh toán</h3>
            <form onSubmit={handleSubmit}>
              <div className="bb-admin__form-group">
                <label>Tên hiển thị *</label>
                <input
                  type="text"
                  className="bb-admin__input"
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                  required
                />
              </div>
              <div className="bb-admin__form-group">
                <label>Mô tả</label>
                <input
                  type="text"
                  className="bb-admin__input"
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                />
              </div>
              {list.find((r) => r.id === editId)?.code === "bank" && (
                <>
                  <div className="bb-admin__form-group">
                    <label>Mã ngân hàng (BIN) – 6 số</label>
                    <input
                      type="text"
                      className="bb-admin__input"
                      value={form.config?.bankBin || ""}
                      onChange={(e) => updateConfig("bankBin", e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="VD: 970415 (MB), 970436, 970416 (ACB)"
                      maxLength={6}
                    />
                    <small style={{ color: "#666" }}>Bắt buộc để tạo mã QR VietQR (app ngân hàng quét được). Tra mã tại vietqr.io</small>
                  </div>
                  <div className="bb-admin__form-row">
                    <div className="bb-admin__form-group">
                      <label>Tên ngân hàng</label>
                      <input
                        type="text"
                        className="bb-admin__input"
                        value={form.config?.bankName || ""}
                        onChange={(e) => updateConfig("bankName", e.target.value)}
                        placeholder="VD: MB Bank"
                      />
                    </div>
                    <div className="bb-admin__form-group">
                      <label>Số tài khoản</label>
                      <input
                        type="text"
                        className="bb-admin__input"
                        value={form.config?.accountNumber || ""}
                        onChange={(e) => updateConfig("accountNumber", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="bb-admin__form-group">
                    <label>Chủ tài khoản</label>
                    <input
                      type="text"
                      className="bb-admin__input"
                      value={form.config?.accountName || ""}
                      onChange={(e) => updateConfig("accountName", e.target.value)}
                      placeholder="VD: CONG TY BOOMBABY"
                    />
                  </div>
                  <div className="bb-admin__form-group">
                    <label>Link hình ảnh QR (tùy chọn)</label>
                    <input
                      type="url"
                      className="bb-admin__input"
                      value={form.config?.qrImageUrl || ""}
                      onChange={(e) => updateConfig("qrImageUrl", e.target.value)}
                      placeholder="https://... hoặc URL ảnh mã QR"
                    />
                    <small style={{ color: "#666" }}>Nếu có link, trang thanh toán khách hàng sẽ dùng ảnh QR này. Để trống thì dùng mã QR tự sinh (VietQR).</small>
                  </div>
                  {(() => {
                    const qrImageUrl = (form.config?.qrImageUrl || "").trim();
                    const bin = String(form.config?.bankBin || "").trim();
                    const acc = String(form.config?.accountNumber || "").replace(/\s/g, "");
                    const hasGenerated = bin.length === 6 && acc;
                    if (qrImageUrl) {
                      return (
                        <div className="bb-admin__vietqr-preview">
                          <label className="bb-admin__vietqr-preview-title">Xem trước hình ảnh QR (từ link)</label>
                          <p className="bb-admin__vietqr-preview-desc">Ảnh QR hiển thị trên trang thanh toán khách hàng.</p>
                          <div className="bb-admin__vietqr-preview-frame">
                            <img src={qrImageUrl} alt="QR từ link" className="bb-admin__vietqr-preview-img" onError={(e) => { e.target.style.display = "none"; e.target.nextElementSibling?.classList.remove("bb-admin__vietqr-preview-img--hide"); }} />
                            <span className="bb-admin__vietqr-preview-img--hide">Không tải được ảnh. Kiểm tra link.</span>
                          </div>
                        </div>
                      );
                    }
                    if (!hasGenerated) return null;
                    const qrPayload = new KitNapas(bin, acc).amount("0").info("Xem truoc QR Admin").payload();
                    return (
                      <div className="bb-admin__vietqr-preview">
                        <label className="bb-admin__vietqr-preview-title">Xem trước mã QR VietQR (tự sinh)</label>
                        <p className="bb-admin__vietqr-preview-desc">Mã QR mẫu (số tiền 0đ). Khách thấy QR với số tiền đơn khi thanh toán.</p>
                        <div className="bb-admin__vietqr-preview-frame">
                          <QRCodeSVG value={qrPayload} size={160} level="M" />
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
              {list.find((r) => r.id === editId)?.code === "momo" && (
                <>
                  <div className="bb-admin__form-group">
                    <label>Số điện thoại Momo nhận tiền</label>
                    <input
                      type="text"
                      className="bb-admin__input"
                      value={form.config?.phoneNumber || ""}
                      onChange={(e) => updateConfig("phoneNumber", e.target.value)}
                      placeholder="VD: 0901234567"
                    />
                  </div>
                  <div className="bb-admin__form-group">
                    <label>Link ảnh thanh toán Momo</label>
                    <input
                      type="url"
                      className="bb-admin__input"
                      value={form.config?.qrImageUrl || ""}
                      onChange={(e) => updateConfig("qrImageUrl", e.target.value)}
                      placeholder="https://... URL ảnh QR / mã thanh toán Momo"
                    />
                    <small style={{ color: "#666" }}>Nếu có link, trang thanh toán sẽ hiển thị ảnh QR/thanh toán Momo này. Để trống thì dùng mã QR tự sinh từ SĐT.</small>
                  </div>
                  {(form.config?.qrImageUrl || "").trim() && (
                    <div className="bb-admin__vietqr-preview">
                      <label className="bb-admin__vietqr-preview-title">Xem trước ảnh thanh toán Momo</label>
                      <div className="bb-admin__vietqr-preview-frame">
                        <img src={form.config.qrImageUrl} alt="QR Momo" className="bb-admin__vietqr-preview-img" onError={(e) => { e.target.style.display = "none"; e.target.nextElementSibling?.classList.remove("bb-admin__vietqr-preview-img--hide"); }} />
                        <span className="bb-admin__vietqr-preview-img--hide">Không tải được ảnh. Kiểm tra link.</span>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Thứ tự hiển thị</label>
                  <input
                    type="number"
                    min={0}
                    className="bb-admin__input"
                    value={form.sort_order}
                    onChange={(e) => updateForm("sort_order", e.target.value)}
                  />
                </div>
                <div className="bb-admin__form-group">
                  <label className="bb-admin__checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => updateForm("is_active", e.target.checked)}
                    />
                    Đang bật (hiển thị khi thanh toán)
                  </label>
                </div>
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

export default AdminPaymentMethods;
