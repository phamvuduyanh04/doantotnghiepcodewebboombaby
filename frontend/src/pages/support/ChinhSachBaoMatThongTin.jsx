import { Link } from "react-router-dom";
import "./Support.css";

function ChinhSachBaoMatThongTin() {
  return (
    <div className="bb-support">
      <h1>Chính sách bảo mật thông tin</h1>
      <div className="bb-support__content">
        <p className="bb-support__intro">
          Tài liệu này là bản viết mới theo cấu trúc tham khảo từ các website thương mại điện tử phổ biến.
          Bạn nên rà soát với luật sư/đơn vị pháp lý trước khi đưa vào vận hành chính thức.
        </p>

        <section>
          <h2>1. Thông tin chúng tôi thu thập</h2>
          <ul>
            <li>Thông tin khách hàng: họ tên, số điện thoại, email, địa chỉ nhận hàng.</li>
            <li>Thông tin đơn hàng: sản phẩm, size, số lượng, thời gian đặt, trạng thái xử lý.</li>
            <li>Thông tin kỹ thuật: dữ liệu trình duyệt, thời điểm truy cập (phục vụ vận hành/khắc phục lỗi).</li>
          </ul>
        </section>

        <section>
          <h2>2. Mục đích sử dụng</h2>
          <ul>
            <li>Xác nhận đơn hàng, giao hàng và hỗ trợ sau bán.</li>
            <li>Trả lời yêu cầu tư vấn, khiếu nại.</li>
            <li>Nâng cấp trải nghiệm người dùng và bảo mật hệ thống.</li>
          </ul>
        </section>

        <section>
          <h2>3. Chia sẻ dữ liệu</h2>
          <p>
            Chúng tôi chỉ chia sẻ thông tin cần thiết cho đối tác vận chuyển/đối tác thanh toán để hoàn tất đơn hàng,
            và chỉ trong phạm vi liên quan đến mục đích đã nêu.
          </p>
        </section>

        <section>
          <h2>4. Bảo mật dữ liệu</h2>
          <p>
            BoomBaby áp dụng các biện pháp kỹ thuật nhằm bảo vệ dữ liệu khỏi truy cập trái phép, mất mát hoặc rò rỉ.
            Tuy nhiên, người dùng vẫn cần tự bảo vệ thông tin tài khoản của mình.
          </p>
        </section>

        <section>
          <h2>5. Liên hệ</h2>
          <p>
            Nếu bạn có câu hỏi về chính sách bảo mật, vui lòng liên hệ: <strong>hello@boombaby.vn</strong>.
          </p>
        </section>

        <Link to="/" className="bb-support__back">
          ← Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
}

export default ChinhSachBaoMatThongTin;

