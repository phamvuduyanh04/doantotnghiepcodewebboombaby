import { Outlet, Link, NavLink, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Admin.css";

function AdminLayout() {
  const { user, initialized } = useAuth();
  const isAdmin = Number(user?.role_id) === 2;

  if (!initialized) {
    return (
      <div className="bb-admin bb-admin--loading">
        <div className="bb-admin__loading-screen">Đang tải...</div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="bb-admin">
      <aside className="bb-admin__sidebar">
        <div className="bb-admin__brand">
          <Link to="/">BoomBaby</Link>
          <span className="bb-admin__badge">Admin</span>
        </div>
        <nav className="bb-admin__nav">
          <NavLink to="/admin" end className="bb-admin__nav-link">
            📊 Tổng quan
          </NavLink>
          <NavLink to="/admin/orders" className="bb-admin__nav-link">
            📦 Đơn hàng
          </NavLink>
          <NavLink to="/admin/customers" className="bb-admin__nav-link">
            👥 Khách hàng
          </NavLink>
          <NavLink to="/admin/products" className="bb-admin__nav-link">
            🛍️ Sản phẩm
          </NavLink>
          <NavLink to="/admin/promo" className="bb-admin__nav-link">
            🏷️ Mã giảm giá
          </NavLink>
          <NavLink to="/admin/payment-methods" className="bb-admin__nav-link">
            💳 Thanh toán
          </NavLink>
        </nav>
        <div className="bb-admin__footer">
          <Link to="/" className="bb-admin__back">← Về trang chủ</Link>
        </div>
      </aside>
      <main className="bb-admin__main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
