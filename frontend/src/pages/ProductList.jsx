import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";
import "./ProductList.css";

const API_BASE = "http://localhost:5000/api";
const PAGE_SIZE = 12;

const TABS = [
  { value: "", label: "Tất cả" },
  { value: "girl", label: "Bé gái" },
  { value: "boy", label: "Bé trai" },
];

function buildProductsQuery({ gender, q, page }) {
  const p = new URLSearchParams();
  p.set("page", String(page));
  p.set("limit", String(PAGE_SIZE));
  if (gender) p.set("gender", gender);
  if (q) p.set("q", q);
  return p.toString();
}

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const gender = searchParams.get("gender") || "";
  const q = (searchParams.get("q") || "").trim();
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const qs = buildProductsQuery({ gender, q, page });
    axios
      .get(`${API_BASE}/products?${qs}`)
      .then((res) => {
        const d = res.data;
        if (Array.isArray(d)) {
          setProducts(d);
          setTotal(d.length);
          setTotalPages(1);
          return;
        }
        setProducts(d.items || []);
        setTotal(d.total ?? 0);
        const tp = d.totalPages ?? 1;
        setTotalPages(tp);
        if (tp >= 1 && page > tp) {
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev);
              next.set("page", String(tp));
              return next;
            },
            { replace: true }
          );
        }
      })
      .catch(() => {
        setProducts([]);
        setTotal(0);
        setTotalPages(1);
      })
      .finally(() => setLoading(false));
  }, [gender, q, page, setSearchParams]);

  const title =
    gender === "girl"
      ? "Thời trang Bé gái"
      : gender === "boy"
        ? "Thời trang Bé trai"
        : "Bộ sưu tập BoomBaby";

  const tabHref = (tabValue) => {
    const p = new URLSearchParams();
    if (tabValue) p.set("gender", tabValue);
    if (q) p.set("q", q);
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const pageHref = useMemo(
    () => (nextPage) => {
      const p = new URLSearchParams(searchParams);
      p.set("page", String(nextPage));
      if (gender) p.set("gender", gender);
      else p.delete("gender");
      if (q) p.set("q", q);
      else p.delete("q");
      return `/products?${p.toString()}`;
    },
    [searchParams, gender, q]
  );

  const pageNumbers = useMemo(() => {
    const max = totalPages;
    if (max <= 7) return Array.from({ length: max }, (_, i) => i + 1);
    const pages = new Set([1, max, page, page - 1, page + 1]);
    const sorted = [...pages].filter((n) => n >= 1 && n <= max).sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push("…");
      out.push(sorted[i]);
    }
    return out;
  }, [totalPages, page]);

  return (
    <div className="bb-products-page">
      <h1 className="bb-products-page__title">
        {title}
        {q ? <span className="bb-products-page__title-sub"> · Tìm “{q}”</span> : null}
      </h1>

      <div className="bb-products-page__tabs">
        {TABS.map((tab) => (
          <Link
            key={tab.value || "all"}
            to={tabHref(tab.value)}
            className={`bb-products-page__tab ${gender === tab.value ? "bb-products-page__tab--active" : ""}`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {!loading && total > 0 ? (
        <p className="bb-products-page__meta">
          Hiển thị {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} trong tổng {total} sản phẩm
        </p>
      ) : null}

      {loading ? (
        <p className="bb-products-page__loading">Đang tải...</p>
      ) : products.length === 0 ? (
        <p className="bb-products-page__empty">
          {q ? "Không tìm thấy sản phẩm phù hợp." : "Chưa có sản phẩm nào."}
        </p>
      ) : (
        <>
          <div className="bb-products-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav className="bb-products-page__pagination" aria-label="Phân trang">
              <Link
                className={`bb-products-page__page-btn ${page <= 1 ? "bb-products-page__page-btn--disabled" : ""}`}
                to={page > 1 ? pageHref(page - 1) : "#"}
                aria-disabled={page <= 1}
                onClick={(e) => page <= 1 && e.preventDefault()}
              >
                ‹ Trước
              </Link>
              <div className="bb-products-page__page-numbers">
                {pageNumbers.map((n, i) =>
                  n === "…" ? (
                    <span key={`e-${i}`} className="bb-products-page__ellipsis">
                      …
                    </span>
                  ) : (
                    <Link
                      key={n}
                      to={pageHref(n)}
                      className={`bb-products-page__page-num ${page === n ? "bb-products-page__page-num--active" : ""}`}
                    >
                      {n}
                    </Link>
                  )
                )}
              </div>
              <Link
                className={`bb-products-page__page-btn ${page >= totalPages ? "bb-products-page__page-btn--disabled" : ""}`}
                to={page < totalPages ? pageHref(page + 1) : "#"}
                aria-disabled={page >= totalPages}
                onClick={(e) => page >= totalPages && e.preventDefault()}
              >
                Sau ›
              </Link>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}

export default ProductList;
