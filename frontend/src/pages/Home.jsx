import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";
import { BANNER_IMAGE } from "../config/productImages.js";
import "./Home.css";

const API_BASE = "http://localhost:5000/api";

function getRecentIds() {
  try {
    const raw = localStorage.getItem("bb_recent");
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function formatTimeLeft(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

const TRUST_ITEMS = [
  { icon: "🚚", title: "Miễn phí vận chuyển đơn từ 299K", sub: "Nhận hàng trong 2-5 ngày" },
  { icon: "🔄", title: "Đổi/trả", sub: "30 ngày đổi trả sản phẩm" },
  { icon: "✓", title: "Bảo đảm chất lượng", sub: "Kiểm tra hàng trước khi nhận" },
  { icon: "📞", title: "Hotline: 0796 223 387", sub: "T2 - T6 8:00-21:00" },
];

function Home() {
  const [products, setProducts] = useState([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    axios
      .get(`${API_BASE}/products`)
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const productsGirl = products.filter((p) => p.gender === "girl" || p.gender === "unisex");
  const productsBoy = products.filter((p) => p.gender === "boy" || p.gender === "unisex");
  const featured = products.slice(0, 8);
  const flashSale = products.slice(0, 10);
  const recentIds = getRecentIds();
  const recent = recentIds.length
    ? recentIds
        .map((rid) => products.find((p) => String(p.id) === String(rid)))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  // simple "deal ends" at next 23:59:59
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const timeLeft = formatTimeLeft(end.getTime() - now);

  return (
    <div className="bb-home">
      {/* Banner hero - split layout */}
      <section className="bb-home__banner">
        <div className="bb-home__banner-inner">
          <div className="bb-home__banner-text">
            <span className="bb-home__banner-tag">🌟 Bộ sưu tập mới 2026</span>
            <h1>Thời trang<br/>dễ thương cho<br/>bé yêu</h1>
            <p>Chất liệu an toàn, thiết kế đáng yêu, giá cả phải chăng — BoomBaby đồng hành cùng tuổi thơ của bé.</p>
            <div className="bb-home__banner-actions">
              <Link to="/products" className="bb-btn-primary">
                Khám phá ngay →
              </Link>
              <Link to="/products?gender=girl" className="bb-btn-outline">
                Bé gái
              </Link>
              <Link to="/products?gender=boy" className="bb-btn-outline">
                Bé trai
              </Link>
            </div>
          </div>
          <div className="bb-home__banner-visual">
            <img src={BANNER_IMAGE} alt="BoomBaby - Thời trang trẻ em" className="bb-home__banner-img" />
          </div>
        </div>
      </section>

      {/* Trust bar - Rabity style */}
      <section className="bb-home__trust">
        <div className="bb-home__trust-inner">
          {TRUST_ITEMS.map((item, i) => (
            <div key={i} className="bb-home__trust-item">
              <span className="bb-home__trust-icon">{item.icon}</span>
              <div>
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Flash sale strip */}
      <section className="bb-home__flash">
        <div className="bb-home__flash-inner">
          <div className="bb-home__flash-head">
            <div>
              <h2>Flash sale</h2>
              <p>Ưu đãi giới hạn trong ngày · Kết thúc sau <strong>{timeLeft}</strong></p>
            </div>
            <Link to="/products" className="bb-home__section-link">Xem tất cả</Link>
          </div>
          <div className="bb-home__flash-row">
            {flashSale.length ? (
              flashSale.map((p) => (
                <div key={p.id} className="bb-home__flash-item">
                  <ProductCard product={p} />
                </div>
              ))
            ) : (
              <p className="bb-home__empty">Đang tải sản phẩm...</p>
            )}
          </div>
        </div>
      </section>

      {/* Dòng sản phẩm mới / Nổi bật */}
      <section className="bb-home__section">
        <div className="bb-home__section-head">
          <h2>Dòng sản phẩm mới</h2>
          <Link to="/products" className="bb-home__section-link">Xem tất cả</Link>
        </div>
        <div className="bb-home__grid">
          {featured.length ? (
            featured.map((p) => <ProductCard key={p.id} product={p} />)
          ) : (
            <p className="bb-home__empty">Đang tải sản phẩm...</p>
          )}
        </div>
      </section>

      {/* Sản phẩm đã xem */}
      {recent.length > 0 && (
        <section className="bb-home__section">
          <div className="bb-home__section-head">
            <h2>Sản phẩm đã xem</h2>
            <Link to="/products" className="bb-home__section-link">Xem thêm</Link>
          </div>
          <div className="bb-home__grid">
            {recent.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Thời trang Bé gái */}
      {productsGirl.length > 0 && (
        <section className="bb-home__section">
          <div className="bb-home__section-head">
            <h2>Thời trang Bé gái</h2>
            <Link to="/products?gender=girl" className="bb-home__section-link">Xem tất cả</Link>
          </div>
          <div className="bb-home__grid">
            {productsGirl.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Thời trang Bé trai */}
      {productsBoy.length > 0 && (
        <section className="bb-home__section">
          <div className="bb-home__section-head">
            <h2>Thời trang Bé trai</h2>
            <Link to="/products?gender=boy" className="bb-home__section-link">Xem tất cả</Link>
          </div>
          <div className="bb-home__grid">
            {productsBoy.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* CTA banner */}
      <section className="bb-home__cta">
        <h2>Khám phá bộ sưu tập</h2>
        <p>Hàng trăm mẫu mã đáng yêu cho bé từ 0–10 tuổi</p>
        <Link to="/products" className="bb-btn-primary bb-btn-primary--light">
          Xem sản phẩm
        </Link>
      </section>
    </div>
  );
}

export default Home;
