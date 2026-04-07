import { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) setSubmitted(true);
    setEmail("");
  };

  return (
    <footer className="bb-footer">
      <div className="bb-footer__top">
        <div className="bb-footer__newsletter">
          <div className="bb-footer__newsletter-inner">
            <h3>ĐĂNG KÝ NHẬN TIN</h3>
            <p>
              Đăng ký ngay và là người đầu tiên nắm được thông tin khi có bộ sưu tập mới, khuyến mãi và các sự kiện dành riêng cho khách hàng.
            </p>

            {submitted ? (
              <p className="bb-footer__newsletter-success">
                Cảm ơn bạn đã đăng ký!
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="bb-footer__newsletter-form">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email của bạn"
                  required
                />
                <button type="submit" className="bb-footer__newsletter-btn">
                  Đăng ký
                </button>
              </form>
            )}

            <div className="bb-footer__social" aria-label="Kênh mạng xã hội">
              <a className="bb-footer__social-btn" href="#" aria-label="Facebook">
                f
              </a>
              <a className="bb-footer__social-btn" href="#" aria-label="TikTok">
                t
              </a>
              <a className="bb-footer__social-btn" href="#" aria-label="Zalo">
                z
              </a>
            </div>
          </div>
        </div>

        <div className="bb-footer__col">
          <h4>VỀ BOOMBABY</h4>
          <ul>
            <li>
              <Link to="/support/gioi-thieu-boombaby#cau-chuyen">Câu chuyện của BoomBaby</Link>
            </li>
            <li>
              <Link to="/support/gioi-thieu-boombaby#tam-nhin">Tầm nhìn & Thương hiệu</Link>
            </li>
            <li>
              <Link to="/support/gioi-thieu-boombaby#phan-phoi">Hệ thống phân phối</Link>
            </li>
            <li>
              <Link to="/support/gioi-thieu-boombaby#tuyen-dung">Tuyển dụng BoomBaby</Link>
            </li>
            <li>
              <Link to="/support/gioi-thieu-boombaby#dai-ly">Trở thành đại lý</Link>
            </li>
          </ul>
        </div>

        <div className="bb-footer__col">
          <h4>HỖ TRỢ KHÁCH HÀNG</h4>
          <ul>
            <li>
              <Link to="/support/huong-dan-dat-hang">Hướng dẫn đặt hàng</Link>
            </li>
            <li>
              <Link to="/support/huong-dan-size">Hướng dẫn chọn size</Link>
            </li>
            <li>
              <Link to="/support/huong-dan-giat-say">Hướng dẫn giặt sấy</Link>
            </li>
            <li>
              <Link to="/profile">Tra cứu đơn hàng</Link>
            </li>
            <li>
              <Link to="/support/doi-tra">Chính sách đổi trả</Link>
            </li>
            <li>
              <Link to="/support/chinh-sach-bao-mat-thong-tin">
                Chính sách bảo mật thông tin
              </Link>
            </li>
          </ul>
        </div>

        <div className="bb-footer__col">
          <h4>CÔNG TY DUY ANH</h4>
          <ul>
            <li>Địa chỉ: Nguyễn Chánh, Hà Nội</li>
            <li>Số điện thoại: 0796 223 387</li>
            <li>Email: hello@boombaby.vn</li>
          </ul>
        </div>
      </div>

      <div className="bb-footer__bottom">
        <div className="bb-footer__badges" aria-label="Chứng nhận và cam kết">
          <span className="bb-footer__badge">🚚 Giao nhanh</span>
          <span className="bb-footer__badge">🛡️ Bảo đảm</span>
          <span className="bb-footer__badge">💳 Thanh toán</span>
          <span className="bb-footer__badge">📦 Đổi trả</span>
        </div>
        <div className="bb-footer__copy">
          © {new Date().getFullYear()} BoomBaby - Thời trang trẻ em.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
