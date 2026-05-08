import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { getProductImageUrl } from "../../config/productImages.js";
import { useAuth } from "../../context/AuthContext.jsx";

const API_BASE = "http://localhost:5000/api";

function getImageUrl(p) {
  const url = getProductImageUrl(p);
  if (url) return url;
  return "/images/placeholder.svg";
}

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  price: "",
  category_id: "",
  gender: "unisex",
  age_range: "",
  images: [],
  sizes: [],
  categories: [],
};

function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Add new
  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState({ ...EMPTY_PRODUCT });
  const [addSaving, setAddSaving] = useState(false);
  const [addMessage, setAddMessage] = useState("");

  // Image inputs
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageError, setNewImageError] = useState("");
  const [addImageUrl, setAddImageUrl] = useState("");
  const [addImageError, setAddImageError] = useState("");

  // Size inputs (for add)
  const [addSizeLabel, setAddSizeLabel] = useState("");
  const [addSizeStock, setAddSizeStock] = useState("");

  // Delete
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchProducts = () => {
    if (!token) return;
    axios
      .get(`${API_BASE}/admin/products`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [token]);

  const fetchCategoriesForAdd = () => {
    if (!token) return;
    axios
      .get(`${API_BASE}/admin/categories`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setNewProduct((p) => ({ ...p, categories: res.data })))
      .catch(() => {});
  };

  useEffect(() => {
    if (!editId || !token) { setEditProduct(null); return; }
    setMessage(""); setNewImageUrl(""); setNewImageError("");
    axios
      .get(`${API_BASE}/admin/products/${editId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        const data = res.data;
        if (!data.images) data.images = [];
        if (data.main_image && !data.images.find((i) => i.image_url === data.main_image)) {
          data.images = [{ image_url: data.main_image, is_main: true }, ...data.images];
        }
        const hasMain = data.images.some((i) => i.is_main);
        if (!hasMain && data.images.length > 0) data.images[0].is_main = true;
        setEditProduct(data);
      })
      .catch(() => setEditProduct(null));
  }, [editId, token]);

  // ── SAVE (edit) ──
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editProduct) return;
    setSaving(true); setMessage("");
    try {
      const mainImg = editProduct.images?.find((i) => i.is_main)?.image_url || null;
      await axios.put(`${API_BASE}/admin/products/${editId}`, {
        name: editProduct.name, description: editProduct.description,
        price: editProduct.price, category_id: editProduct.category_id,
        gender: editProduct.gender, age_range: editProduct.age_range, main_image: mainImg,
      }, { headers: { Authorization: `Bearer ${token}` } });

      if (editProduct.images?.length) {
        await axios.put(`${API_BASE}/admin/products/${editId}/images`, {
          images: editProduct.images.map((img) => ({ image_url: img.image_url, is_main: !!img.is_main })),
        }, { headers: { Authorization: `Bearer ${token}` } });
      }

      const sizesPayload = (editProduct.sizes || []).map((s) => ({ size_label: s.size_label, stock: Number(s.stock) || 0 }));
      if (sizesPayload.length) {
        await axios.put(`${API_BASE}/admin/products/${editId}/sizes`, { sizes: sizesPayload }, { headers: { Authorization: `Bearer ${token}` } });
      }
      setMessage("Đã lưu.");
      fetchProducts();
      setTimeout(() => { setEditId(null); setEditProduct(null); }, 800);
    } catch (err) {
      setMessage(err.response?.data?.message || "Lỗi lưu sản phẩm");
    } finally { setSaving(false); }
  };

  // ── ADD NEW ──
  const handleOpenAdd = () => {
    setShowAdd(true); setAddMessage(""); setAddImageUrl(""); setAddImageError("");
    setAddSizeLabel(""); setAddSizeStock("");
    setNewProduct({ ...EMPTY_PRODUCT });
    fetchCategoriesForAdd();
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAddSaving(true); setAddMessage("");
    try {
      const mainImg = newProduct.images?.find((i) => i.is_main)?.image_url || null;
      await axios.post(`${API_BASE}/admin/products`, {
        name: newProduct.name, description: newProduct.description,
        price: newProduct.price, category_id: newProduct.category_id || null,
        gender: newProduct.gender, age_range: newProduct.age_range,
        main_image: mainImg, images: newProduct.images || [], sizes: newProduct.sizes || [],
      }, { headers: { Authorization: `Bearer ${token}` } });
      setAddMessage("Đã thêm sản phẩm thành công!");
      fetchProducts();
      setTimeout(() => { setShowAdd(false); setNewProduct({ ...EMPTY_PRODUCT }); }, 800);
    } catch (err) {
      setAddMessage(err.response?.data?.message || "Lỗi thêm sản phẩm");
    } finally { setAddSaving(false); }
  };

  const updateNew = (field, value) => setNewProduct((p) => ({ ...p, [field]: value }));

  // ── DELETE ──
  const handleDeleteProduct = async () => {
    if (!deleteId) return;
    setDeleting(true); setDeleteError("");
    try {
      await axios.delete(`${API_BASE}/admin/products/${deleteId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchProducts(); setDeleteId(null);
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Lỗi xóa sản phẩm");
    } finally { setDeleting(false); }
  };

  // ── Edit helpers ──
  const updateEdit = (field, value) => setEditProduct((p) => (p ? { ...p, [field]: value } : null));
  const updateSizeStock = (index, stock) => {
    setEditProduct((p) => {
      if (!p || !p.sizes) return p;
      const next = [...p.sizes];
      next[index] = { ...next[index], stock };
      return { ...p, sizes: next };
    });
  };

  // ── Image helpers (EDIT) ──
  const handleAddImage = () => {
    const url = newImageUrl.trim();
    if (!url) return;
    try { new URL(url); } catch { setNewImageError("URL không hợp lệ"); return; }
    setNewImageError("");
    setEditProduct((p) => {
      if (!p) return p;
      if ((p.images || []).some((i) => i.image_url === url)) { setNewImageError("Ảnh này đã tồn tại"); return p; }
      const isFirst = !p.images || p.images.length === 0;
      return { ...p, images: [...(p.images || []), { image_url: url, is_main: isFirst }] };
    });
    setNewImageUrl("");
  };
  const handleRemoveImage = (index) => {
    setEditProduct((p) => {
      if (!p) return p;
      const next = p.images.filter((_, i) => i !== index);
      if (!next.some((i) => i.is_main) && next.length > 0) next[0] = { ...next[0], is_main: true };
      return { ...p, images: next };
    });
  };
  const handleSetMain = (index) => {
    setEditProduct((p) => {
      if (!p) return p;
      return { ...p, images: p.images.map((img, i) => ({ ...img, is_main: i === index })) };
    });
  };
  const handleMoveImage = (index, direction) => {
    setEditProduct((p) => {
      if (!p) return p;
      const next = [...p.images];
      const target = index + direction;
      if (target < 0 || target >= next.length) return p;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...p, images: next };
    });
  };

  // ── Image helpers (ADD) ──
  const handleAddImageForNew = () => {
    const url = addImageUrl.trim();
    if (!url) return;
    try { new URL(url); } catch { setAddImageError("URL không hợp lệ"); return; }
    setAddImageError("");
    setNewProduct((p) => {
      if ((p.images || []).some((i) => i.image_url === url)) { setAddImageError("Ảnh này đã tồn tại"); return p; }
      const isFirst = !p.images || p.images.length === 0;
      return { ...p, images: [...(p.images || []), { image_url: url, is_main: isFirst }] };
    });
    setAddImageUrl("");
  };
  const handleRemoveImageForNew = (index) => {
    setNewProduct((p) => {
      const next = (p.images || []).filter((_, i) => i !== index);
      if (!next.some((i) => i.is_main) && next.length > 0) next[0] = { ...next[0], is_main: true };
      return { ...p, images: next };
    });
  };
  const handleSetMainForNew = (index) => {
    setNewProduct((p) => ({ ...p, images: (p.images || []).map((img, i) => ({ ...img, is_main: i === index })) }));
  };

  // ── Size helpers (ADD) ──
  const handleAddSizeForNew = () => {
    const label = addSizeLabel.trim().toUpperCase();
    const stock = parseInt(addSizeStock, 10);
    if (!label || isNaN(stock) || stock < 0) return;
    setNewProduct((p) => {
      if ((p.sizes || []).some((s) => s.size_label === label)) return p;
      return { ...p, sizes: [...(p.sizes || []), { size_label: label, stock }] };
    });
    setAddSizeLabel(""); setAddSizeStock("");
  };
  const handleRemoveSizeForNew = (index) => {
    setNewProduct((p) => ({ ...p, sizes: (p.sizes || []).filter((_, i) => i !== index) }));
  };

  if (loading) return <div className="bb-admin__loading">Đang tải...</div>;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>Quản lý sản phẩm</h1>
        <button type="button" className="bb-btn-primary" onClick={handleOpenAdd} style={{ whiteSpace: "nowrap" }}>
          + Thêm sản phẩm
        </button>
      </div>

      {products.length === 0 ? (
        <p className="bb-admin__empty">Chưa có sản phẩm nào.</p>
      ) : (
        <div className="bb-admin__table-wrap">
          <table className="bb-admin__table">
            <thead>
              <tr>
                <th>Ảnh</th><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Giới tính</th><th>Size / Tồn kho</th><th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={getImageUrl(p)} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 4 }} onError={(e) => { e.target.src = "/images/placeholder.svg"; }} />
                  </td>
                  <td><Link to={`/products/${p.id}`} target="_blank" rel="noopener noreferrer">{p.name}</Link></td>
                  <td>{p.category_name || "—"}</td>
                  <td>{Number(p.price).toLocaleString("vi-VN")} đ</td>
                  <td>{p.gender === "girl" ? "Bé gái" : p.gender === "boy" ? "Bé trai" : "Unisex"}</td>
                  <td>{p.sizes?.length ? p.sizes.map((s) => `${s.size_label}(${s.stock})`).join(", ") : "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="bb-admin__btn-sm" onClick={() => setEditId(p.id)}>Sửa</button>
                      <button type="button" className="bb-admin__btn-sm" onClick={() => { setDeleteId(p.id); setDeleteError(""); }}
                        style={{ background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5" }}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── DELETE CONFIRM ── */}
      {deleteId && (
        <div className="bb-admin__modal" onClick={() => !deleting && setDeleteId(null)}>
          <div className="bb-admin__modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <h3>Xác nhận xóa</h3>
            <p>Bạn có chắc chắn muốn xóa sản phẩm <strong>#{deleteId}</strong>?</p>
            <p style={{ fontSize: 13, color: "#888" }}>Hành động này không thể hoàn tác. Sản phẩm đã có trong đơn hàng sẽ không thể xóa.</p>
            {deleteError && <p className="bb-admin__form-msg bb-admin__form-msg--error">{deleteError}</p>}
            <div className="bb-admin__form-actions">
              <button type="button" className="bb-admin__btn-sm" onClick={() => setDeleteId(null)} disabled={deleting}>Hủy</button>
              <button type="button" className="bb-btn-primary" onClick={handleDeleteProduct} disabled={deleting} style={{ background: "#dc2626" }}>
                {deleting ? "Đang xóa..." : "Xóa sản phẩm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD PRODUCT MODAL ── */}
      {showAdd && (
        <div className="bb-admin__modal" onClick={() => !addSaving && setShowAdd(false)}>
          <div className="bb-admin__modal-content bb-admin__modal-content--wide" onClick={(e) => e.stopPropagation()}>
            <h3>Thêm sản phẩm mới</h3>
            <form onSubmit={handleAddProduct}>
              {/* Images */}
              <div className="bb-admin__form-group">
                <label>Hình ảnh sản phẩm</label>
                {(newProduct.images || []).length > 0 ? (
                  <div className="bb-admin__img-gallery">
                    {newProduct.images.map((img, i) => (
                      <div key={i} className={`bb-admin__img-card${img.is_main ? " bb-admin__img-card--main" : ""}`}>
                        <div className="bb-admin__img-card-thumb">
                          <img src={img.image_url} alt={`Ảnh ${i + 1}`} onError={(e) => { e.target.src = "/images/placeholder.svg"; }} />
                          {img.is_main && <span className="bb-admin__img-badge">Ảnh chính</span>}
                        </div>
                        <div className="bb-admin__img-card-actions">
                          {!img.is_main && (
                            <button type="button" className="bb-admin__img-btn bb-admin__img-btn--main" title="Đặt làm ảnh chính" onClick={() => handleSetMainForNew(i)}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                            </button>
                          )}
                          <button type="button" className="bb-admin__img-btn bb-admin__img-btn--delete" title="Xóa ảnh" onClick={() => handleRemoveImageForNew(i)}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          </button>
                        </div>
                        <div className="bb-admin__img-card-url" title={img.image_url}>{img.image_url.length > 30 ? "…" + img.image_url.slice(-28) : img.image_url}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="bb-admin__empty" style={{ fontSize: 13, margin: "6px 0" }}>Chưa có ảnh nào.</p>
                )}
                <div className="bb-admin__img-add-row">
                  <input type="text" value={addImageUrl} onChange={(e) => { setAddImageUrl(e.target.value); setAddImageError(""); }}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddImageForNew(); } }}
                    className="bb-admin__input" placeholder="Nhập URL ảnh mới rồi nhấn Thêm..." />
                  <button type="button" className="bb-admin__btn-sm bb-admin__btn-sm--add" onClick={handleAddImageForNew}>+ Thêm ảnh</button>
                </div>
                {addImageError && <p className="bb-admin__form-msg bb-admin__form-msg--error">{addImageError}</p>}
              </div>

              <div className="bb-admin__form-group">
                <label>Tên sản phẩm <span style={{ color: "red" }}>*</span></label>
                <input type="text" value={newProduct.name} onChange={(e) => updateNew("name", e.target.value)} required className="bb-admin__input" />
              </div>
              <div className="bb-admin__form-group">
                <label>Mô tả</label>
                <textarea value={newProduct.description} onChange={(e) => updateNew("description", e.target.value)} rows={3} className="bb-admin__input" />
              </div>
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Giá (đ) <span style={{ color: "red" }}>*</span></label>
                  <input type="number" min={0} value={newProduct.price} onChange={(e) => updateNew("price", e.target.value)} required className="bb-admin__input" />
                </div>
                <div className="bb-admin__form-group">
                  <label>Danh mục <span style={{ color: "red" }}>*</span></label>
                  <select value={newProduct.category_id} onChange={(e) => updateNew("category_id", e.target.value ? Number(e.target.value) : "")} className="bb-admin__input" required>
                    <option value="">— Chọn —</option>
                    {(newProduct.categories || []).map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                </div>
              </div>
              <div className="bb-admin__form-row">
                <div className="bb-admin__form-group">
                  <label>Giới tính</label>
                  <select value={newProduct.gender} onChange={(e) => updateNew("gender", e.target.value)} className="bb-admin__input">
                    <option value="girl">Bé gái</option>
                    <option value="boy">Bé trai</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>
                <div className="bb-admin__form-group">
                  <label>Độ tuổi</label>
                  <input type="text" value={newProduct.age_range} onChange={(e) => updateNew("age_range", e.target.value)} className="bb-admin__input" placeholder="3-6 tuổi" />
                </div>
              </div>

              {/* Sizes */}
              <div className="bb-admin__form-group">
                <label>Size & Tồn kho</label>
                {(newProduct.sizes || []).length > 0 && (
                  <div className="bb-admin__sizes-edit" style={{ marginBottom: 8 }}>
                    {newProduct.sizes.map((s, i) => (
                      <div key={s.size_label} className="bb-admin__size-row" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span>Size {s.size_label} — SL: {s.stock}</span>
                        <button type="button" className="bb-admin__img-btn bb-admin__img-btn--delete" title="Xóa size" onClick={() => handleRemoveSizeForNew(i)}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="text" value={addSizeLabel} onChange={(e) => setAddSizeLabel(e.target.value)}
                    className="bb-admin__input bb-admin__input--sm" placeholder="Size (S, M...)" style={{ width: 100 }} />
                  <input type="number" min={0} value={addSizeStock} onChange={(e) => setAddSizeStock(e.target.value)}
                    className="bb-admin__input bb-admin__input--sm" placeholder="Số lượng" style={{ width: 100 }}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSizeForNew(); } }} />
                  <button type="button" className="bb-admin__btn-sm bb-admin__btn-sm--add" onClick={handleAddSizeForNew}>+ Size</button>
                </div>
              </div>

              {addMessage && <p className={`bb-admin__form-msg${addMessage.includes("thành công") ? "" : " bb-admin__form-msg--error"}`}>{addMessage}</p>}
              <div className="bb-admin__form-actions">
                <button type="button" className="bb-admin__btn-sm" onClick={() => setShowAdd(false)} disabled={addSaving}>Hủy</button>
                <button type="submit" className="bb-btn-primary" disabled={addSaving}>{addSaving ? "Đang lưu..." : "Thêm sản phẩm"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT PRODUCT MODAL ── */}
      {editId && (
        <div className="bb-admin__modal" onClick={() => !saving && setEditId(null)}>
          <div className="bb-admin__modal-content bb-admin__modal-content--wide" onClick={(e) => e.stopPropagation()}>
            <h3>Sửa sản phẩm #{editId}</h3>
            {!editProduct ? (
              <p>Đang tải...</p>
            ) : (
              <form onSubmit={handleSaveProduct}>
                <div className="bb-admin__form-group">
                  <label>Hình ảnh sản phẩm</label>
                  {(editProduct.images || []).length > 0 ? (
                    <div className="bb-admin__img-gallery">
                      {editProduct.images.map((img, i) => (
                        <div key={i} className={`bb-admin__img-card${img.is_main ? " bb-admin__img-card--main" : ""}`}>
                          <div className="bb-admin__img-card-thumb">
                            <img src={img.image_url} alt={`Ảnh ${i + 1}`} onError={(e) => { e.target.src = "/images/placeholder.svg"; }} />
                            {img.is_main && <span className="bb-admin__img-badge">Ảnh chính</span>}
                          </div>
                          <div className="bb-admin__img-card-actions">
                            {!img.is_main && (
                              <button type="button" className="bb-admin__img-btn bb-admin__img-btn--main" title="Đặt làm ảnh chính" onClick={() => handleSetMain(i)}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                              </button>
                            )}
                            <button type="button" className="bb-admin__img-btn" title="Di chuyển sang trái" onClick={() => handleMoveImage(i, -1)} disabled={i === 0}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                            </button>
                            <button type="button" className="bb-admin__img-btn" title="Di chuyển sang phải" onClick={() => handleMoveImage(i, 1)} disabled={i === editProduct.images.length - 1}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                            </button>
                            <button type="button" className="bb-admin__img-btn bb-admin__img-btn--delete" title="Xóa ảnh" onClick={() => handleRemoveImage(i)}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            </button>
                          </div>
                          <div className="bb-admin__img-card-url" title={img.image_url}>{img.image_url.length > 30 ? "…" + img.image_url.slice(-28) : img.image_url}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="bb-admin__empty" style={{ fontSize: 13, margin: "6px 0" }}>Chưa có ảnh nào. Thêm ảnh bên dưới.</p>
                  )}
                  <div className="bb-admin__img-add-row">
                    <input type="text" value={newImageUrl} onChange={(e) => { setNewImageUrl(e.target.value); setNewImageError(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddImage(); } }}
                      className="bb-admin__input" placeholder="Nhập URL ảnh mới rồi nhấn Thêm..." />
                    <button type="button" className="bb-admin__btn-sm bb-admin__btn-sm--add" onClick={handleAddImage}>+ Thêm ảnh</button>
                  </div>
                  {newImageError && <p className="bb-admin__form-msg bb-admin__form-msg--error">{newImageError}</p>}
                </div>

                <div className="bb-admin__form-group">
                  <label>Tên sản phẩm</label>
                  <input type="text" value={editProduct.name || ""} onChange={(e) => updateEdit("name", e.target.value)} required className="bb-admin__input" />
                </div>
                <div className="bb-admin__form-group">
                  <label>Mô tả</label>
                  <textarea value={editProduct.description || ""} onChange={(e) => updateEdit("description", e.target.value)} rows={3} className="bb-admin__input" />
                </div>
                <div className="bb-admin__form-row">
                  <div className="bb-admin__form-group">
                    <label>Giá (đ)</label>
                    <input type="number" min={0} value={editProduct.price ?? ""} onChange={(e) => updateEdit("price", e.target.value)} required className="bb-admin__input" />
                  </div>
                  <div className="bb-admin__form-group">
                    <label>Danh mục</label>
                    <select value={editProduct.category_id ?? ""} onChange={(e) => updateEdit("category_id", e.target.value ? Number(e.target.value) : null)} className="bb-admin__input">
                      <option value="">— Chọn —</option>
                      {(editProduct.categories || []).map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                    </select>
                  </div>
                </div>
                <div className="bb-admin__form-row">
                  <div className="bb-admin__form-group">
                    <label>Giới tính</label>
                    <select value={editProduct.gender || "unisex"} onChange={(e) => updateEdit("gender", e.target.value)} className="bb-admin__input">
                      <option value="girl">Bé gái</option>
                      <option value="boy">Bé trai</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </div>
                  <div className="bb-admin__form-group">
                    <label>Độ tuổi (vd: 3-6 tuổi)</label>
                    <input type="text" value={editProduct.age_range || ""} onChange={(e) => updateEdit("age_range", e.target.value)} className="bb-admin__input" placeholder="3-6 tuổi" />
                  </div>
                </div>
                <div className="bb-admin__form-group">
                  <label>Tồn kho theo size</label>
                  <div className="bb-admin__sizes-edit">
                    {(editProduct.sizes || []).map((s, i) => (
                      <div key={s.size_label || i} className="bb-admin__size-row">
                        <span>Size {s.size_label}</span>
                        <input type="number" min={0} value={s.stock ?? 0} onChange={(e) => updateSizeStock(i, e.target.value)} className="bb-admin__input bb-admin__input--sm" />
                      </div>
                    ))}
                  </div>
                </div>
                {message && <p className="bb-admin__form-msg">{message}</p>}
                <div className="bb-admin__form-actions">
                  <button type="button" className="bb-admin__btn-sm" onClick={() => setEditId(null)} disabled={saving}>Hủy</button>
                  <button type="submit" className="bb-btn-primary" disabled={saving}>{saving ? "Đang lưu..." : "Lưu"}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default AdminProducts;