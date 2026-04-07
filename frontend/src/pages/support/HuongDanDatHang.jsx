import { Link } from "react-router-dom";
import "./Support.css";

function HuongDanDatHang() {
  return (
    <div className="bb-support">
      <h1>Hướng dẫn đặt hàng</h1>
      <div className="bb-support__content">
        <p className="bb-support__intro">
          Dưới đây là các bước đặt hàng tại BoomBaby (mô tả ngắn gọn, dễ làm theo). Bạn có thể liên hệ CSKH để được hỗ trợ thêm.
        </p>

        <section>
          <h2>1. Chọn sản phẩm</h2>
          <ul>
            <li>Truy cập mục <strong>Sản phẩm</strong> để lọc theo <strong>Bé gái</strong>/<strong>Bé trai</strong> hoặc dùng ô tìm kiếm.</li>
            <li>Mở trang chi tiết để xem mô tả, hình ảnh và chọn <strong>size</strong>.</li>
          </ul>
        </section>

        <section>
          <h2>2. Thêm vào giỏ & kiểm tra</h2>
          <ul>
            <li>Nhấn <strong>Thêm vào giỏ</strong> với đúng size.</li>
            <li>Vào trang <strong>Giỏ hàng</strong> để kiểm tra số lượng, giá và tiến hành thanh toán.</li>
          </ul>
        </section>

        <section>
          <h2>3. Đăng nhập (nếu cần)</h2>
          <p>
            Một số thao tác như tạo đơn/tra cứu đơn thường yêu cầu đăng nhập để gắn đơn vào tài khoản của bạn.
          </p>
        </section>

        <section>
          <h2>4. Thanh toán</h2>
          <ul>
            <li>Chọn địa chỉ nhận hàng.</li>
            <li>Chọn phương thức thanh toán (ví dụ: COD hoặc chuyển khoản).</li>
            <li>Xác nhận đặt hàng để hoàn tất.</li>
          </ul>
        </section>

        <section>
          <h2>5. Nhận hàng & theo dõi đơn</h2>
          <ul>
            <li>Trạng thái đơn sẽ hiển thị trong <strong>Hồ sơ / Đơn hàng</strong>.</li>
            <li>Nếu cần hỗ trợ gấp, vui lòng liên hệ <strong>Hotline 0796 223 387</strong>.</li>
          </ul>
        </section>

        <Link to="/" className="bb-support__back">
          ← Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
}

export default HuongDanDatHang;

