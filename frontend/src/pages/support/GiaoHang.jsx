import { Link } from "react-router-dom";
import "./Support.css";

function GiaoHang() {
  return (
    <div className="bb-support">
      <h1>Phí vận chuyển và thời gian giao hàng</h1>
      <div className="bb-support__content">
        <section>
          <h2>1. Phí giao hàng các đơn hàng mua trực tuyến</h2>
          <ul>
            <li>Phí ship toàn quốc đồng giá <strong>25.000 VNĐ</strong>.</li>
            <li>Hóa đơn từ <strong>500.000 VNĐ</strong> được <strong>Freeship</strong> trên toàn quốc.</li>
          </ul>
        </section>

        <section>
          <h2>2. Thời gian giao hàng (tham khảo)</h2>
          <ul>
            <li><strong>Khu vực nội thành Hà Nội và TP. Hồ Chí Minh:</strong> Dự kiến nhận hàng từ 2–3 ngày làm việc (trừ ngày lễ).</li>
            <li><strong>Khu vực ngoại thành và các tỉnh:</strong> Dự kiến nhận hàng từ 3–5 ngày (trừ ngày lễ).</li>
            <li>Quý khách có thể kiểm tra lại đơn hàng đã đặt thành công tại email đã đăng ký.</li>
          </ul>
        </section>

        <section>
          <h2>3. Giao hàng trong ngày</h2>
          <p>Ship gấp nhận hàng ngay trong ngày — hỗ trợ book giao qua đối tác vận chuyển (Grab, Ahamove hoặc tương tự).</p>
          <ul>
            <li>Shipper chỉ đi giao hàng; quý khách <strong>thanh toán trước</strong> tiền sản phẩm qua Chuyển khoản, VNPay, Momo, ZaloPay.</li>
            <li><strong>Phí ship</strong> thanh toán sau với shipper khi nhận được hàng.</li>
            <li>Phí ship chênh lệch theo khung giờ book.</li>
            <li>Hóa đơn từ 500.000 VNĐ được hỗ trợ 25.000 VNĐ phí ship (trừ trực tiếp vào đơn hàng) khi dùng giao trong ngày.</li>
            <li><strong>Khung giờ nhận đơn book gấp:</strong> Thứ 2 – Thứ 7: 9h – 16h30. Chủ Nhật kho không làm việc.</li>
          </ul>
          <p className="bb-support__highlight">
            Quý khách có nhu cầu book đơn gấp vui lòng liên hệ CSKH để được hỗ trợ (Hotline, Zalo, Messenger).
          </p>
        </section>

        <Link to="/" className="bb-support__back">← Quay lại trang chủ</Link>
      </div>
    </div>
  );
}

export default GiaoHang;
