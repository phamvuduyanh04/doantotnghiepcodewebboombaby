import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Header.css";
import { useAuth } from "../context/AuthContext.jsx";
import ContactFab from "./ContactFab.jsx";

const API_BASE = "http://localhost:5000/api";

const MEGA_MENU = [
  {
    key: "girl",
    label: "Bé gái",
    items: [
      { title: "Đầm váy", links: [
        { label: "Tất cả đầm váy", to: "/products?gender=girl" },
        { label: "Đầm ngắn tay", to: "/products?gender=girl&q=đầm" },
        { label: "Chân váy", to: "/products?gender=girl&q=v%C3%A1y" },
        { label: "Yếm bé gái", to: "/products?gender=girl&q=y%E1%BA%BFm" },
      ]},
      { title: "Áo", links: [
        { label: "Áo thun", to: "/products?gender=girl&q=%C3%A1o%20thun" },
        { label: "Áo dài tay", to: "/products?gender=girl&q=%C3%A1o%20d%C3%A0i%20tay" },
        { label: "Áo khoác", to: "/products?gender=girl&q=%C3%A1o%20kho%C3%A1c" },
      ]},
      { title: "Phụ kiện", links: [
        { label: "Giày dép", to: "/products?gender=girl&q=gi%C3%A0y" },
        { label: "Mũ nón", to: "/products?gender=girl&q=m%C5%A9" },
        { label: "Balo/túi", to: "/products?gender=girl&q=balo" },
      ]},
    ],
  },
  {
    key: "boy",
    label: "Bé trai",
    items: [
      { title: "Áo", links: [
        { label: "Tất cả áo", to: "/products?gender=boy" },
        { label: "Áo thun ngắn tay", to: "/products?gender=boy&q=%C3%A1o%20thun" },
        { label: "Áo dài tay", to: "/products?gender=boy&q=%C3%A1o%20d%C3%A0i%20tay" },
        { label: "Áo khoác", to: "/products?gender=boy&q=%C3%A1o%20kho%C3%A1c" },
      ]},
      { title: "Quần", links: [
        { label: "Quần short", to: "/products?gender=boy&q=short" },
        { label: "Quần dài", to: "/products?gender=boy&q=qu%E1%BA%A7n" },
      ]},
      { title: "Phụ kiện", links: [
        { label: "Giày dép", to: "/products?gender=boy&q=gi%C3%A0y" },
        { label: "Mũ nón", to: "/products?gender=boy&q=m%C5%A9" },
        { label: "Balo", to: "/products?gender=boy&q=balo" },
      ]},
    ],
  },
  {
    key: "collections",
    label: "Bộ sưu tập mới",
    items: [
      { title: "Gợi ý", links: [
        { label: "Hàng mới", to: "/products" },
        { label: "Premium (gợi ý)", to: "/products?q=premium" },
        { label: "Mùa lễ hội (gợi ý)", to: "/products?q=festival" },
      ]},
      { title: "Theo nhu cầu", links: [
        { label: "Set đồ tiện lợi", to: "/products?q=set" },
        { label: "Đồ bộ", to: "/products?q=%C4%91%E1%BB%93%20b%E1%BB%99" },
      ]},
    ],
  },
];

function Header() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [activeMega, setActiveMega] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);

  const megaByKey = useMemo(() => {
    const m = new Map();
    MEGA_MENU.forEach((x) => m.set(x.key, x));
    return m;
  }, []);

  const closeAll = () => {
    setActiveMega(null);
    setMobileOpen(false);
    setAccountOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = q.trim();
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : "/products");
    setMobileOpen(false);
  };

  useEffect(() => {
    let alive = true;
    const fetchCount = async () => {
      if (!user || !token) {
        if (alive) setCartCount(0);
        return;
      }
      try {
        const res = await axios.get(`${API_BASE}/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const count = Array.isArray(res.data?.items) ? res.data.items.reduce((s, it) => s + Number(it.quantity || 0), 0) : 0;
        if (alive) setCartCount(count);
      } catch {
        if (alive) setCartCount(0);
      }
    };

    fetchCount();
    const t = setInterval(fetchCount, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [user, token]);

  return (
    <header className="bb-header">
      {/* Top bar */}
      <div className="bb-topbar">
        <div className="bb-topbar__inner">
          <span className="bb-topbar__location">Giao tới Hà Nội</span>
          <span className="bb-topbar__divider">|</span>
          <a className="bb-topbar__hotline" href="tel:0796223387" aria-label="Gọi hotline 0796 223 387">
            Hotline: 0796 223 387
          </a>
          <div className="bb-topbar__right">
            <Link to="/cart" className="bb-topbar__cart-summary">
              Giỏ hàng {cartCount > 0 ? `(${cartCount})` : ""}
            </Link>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="bb-nav">
        <div className="bb-nav__inner">
          <Link to="/" className="bb-nav__brand">
            <span className="bb-logo">BoomBaby</span>
            <span className="bb-tagline">Thời trang trẻ em</span>
          </Link>

          <button
            type="button"
            className="bb-nav__burger"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav className={`bb-nav__menu ${mobileOpen ? "bb-nav__menu--open" : ""}`} onMouseLeave={() => setActiveMega(null)}>
            <div className="bb-nav__menu-row">
              <Link to="/products?gender=girl" onClick={closeAll}>Bé gái</Link>
              <Link to="/products?gender=boy" onClick={closeAll}>Bé trai</Link>

              {MEGA_MENU.map((m) => (
                <div
                  key={m.key}
                  className="bb-mega"
                  onMouseEnter={() => setActiveMega(m.key)}
                >
                  <button
                    type="button"
                    className={`bb-mega__trigger ${activeMega === m.key ? "bb-mega__trigger--open" : ""}`}
                    aria-expanded={activeMega === m.key}
                    aria-haspopup="true"
                    onClick={() => setActiveMega((v) => (v === m.key ? null : m.key))}
                  >
                    {m.label}
                    <span className="bb-mega__chev">▼</span>
                  </button>

                  <div className={`bb-mega__panel ${activeMega === m.key ? "bb-mega__panel--open" : ""}`}>
                    <div className="bb-mega__panel-inner">
                      {(megaByKey.get(m.key)?.items || []).map((col) => (
                        <div key={col.title} className="bb-mega__col">
                          <div className="bb-mega__title">{col.title}</div>
                          <ul className="bb-mega__links">
                            {col.links.map((l) => (
                              <li key={l.to + l.label}>
                                <Link to={l.to} onClick={closeAll}>{l.label}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form className="bb-nav__search" onSubmit={handleSearchSubmit}>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Bạn cần tìm gì?"
                aria-label="Tìm kiếm sản phẩm"
              />
              <button type="submit" aria-label="Tìm kiếm">🔎</button>
            </form>
          </nav>

          <div className="bb-nav__actions">
            <button type="button" className="bb-icon-btn" aria-label="Yêu thích" title="Yêu thích">
              ♡
            </button>

            <Link to="/cart" className="bb-icon-btn bb-icon-btn--link" aria-label="Giỏ hàng" title="Giỏ hàng">
              🛒
              {cartCount > 0 ? <span className="bb-icon-btn__badge">{cartCount}</span> : null}
            </Link>

            {user ? (
              <div
                className="bb-account"
                onMouseEnter={() => setAccountOpen(true)}
                onMouseLeave={() => setAccountOpen(false)}
              >
                <button
                  type="button"
                  className="bb-icon-btn"
                  aria-label="Tài khoản"
                  title={user.name ? `Xin chào, ${user.name}` : "Tài khoản"}
                  onClick={() => setAccountOpen((v) => !v)}
                >
                  👤
                </button>
                <div className={`bb-account__menu ${accountOpen ? "bb-account__menu--open" : ""}`}>
                  <div className="bb-account__name">Xin chào, {user.name}</div>
                  <Link to="/profile" onClick={closeAll}>Tài khoản</Link>
                  <Link to="/cart" onClick={closeAll}>Giỏ hàng</Link>
                  {Number(user.role_id) === 2 ? <Link to="/admin" onClick={closeAll}>Admin</Link> : null}
                  <button type="button" onClick={logout} className="bb-account__logout">Đăng xuất</button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  className="bb-icon-btn"
                  aria-label="Đăng nhập"
                  title="Đăng nhập"
                  onClick={() => navigate("/login", { state: { returnTo: "/" } })}
                >
                  👤
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ContactFab />
    </header>
  );
}

export default Header;
