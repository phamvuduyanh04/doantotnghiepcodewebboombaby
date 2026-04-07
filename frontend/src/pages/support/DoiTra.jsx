import { Link } from "react-router-dom";
import "./Support.css";

function DoiTra() {
  return (
    <div className="bb-support">
      <h1>Chính sách đổi trả</h1>
      <div className="bb-support__content">
        <p className="bb-support__intro">
          Nếu sản phẩm không vừa size hoặc chưa ưng ý, bạn cứ liên hệ ngay BoomBaby nhé! Chúng tôi luôn sẵn sàng hỗ trợ từ <strong>08:00 – 21:00</strong> mỗi ngày.
        </p>

        <section className="bb-support__channels">
          <h2>Kênh liên hệ</h2>
          <ul>
            <li><strong>Hotline:</strong> 0796 223 387 (Chăm sóc khách hàng)</li>
            <li><strong>Email:</strong> hello@boombaby.vn</li>
            <li><strong>Fanpage:</strong> BoomBaby – Thời trang trẻ em</li>
          </ul>
        </section>

        <section>
          <h2>1. Chính sách đổi trả theo nhóm sản phẩm</h2>

          <h3>Quần áo trẻ em</h3>
          <ul>
            <li>Đổi hàng hoặc hoàn tiền <strong>100%</strong> nếu sản phẩm lỗi do nhà sản xuất.</li>
            <li>Sản phẩm <strong>chưa sử dụng</strong> được đổi <strong>trong 30 ngày</strong> kể từ ngày nhận hàng online.</li>
            <li>Sản phẩm độc quyền online: chỉ hỗ trợ đổi online.</li>
          </ul>

          <h3>Phụ kiện</h3>
          <p>Giày dép, balo, túi xách: hỗ trợ <strong>1 đổi 1 trong 7 ngày</strong> nếu lỗi do nhà sản xuất (tính từ ngày nhận hàng).</p>

          <h3>Đồ lót – tất (vớ)</h3>
          <p><strong>Không áp dụng đổi trả</strong> (trừ lỗi từ nhà sản xuất).</p>
        </section>

        <section>
          <h2>2. Điều kiện áp dụng đổi trả</h2>
          <ul>
            <li>Sản phẩm còn <strong>nguyên tem mác</strong>, <strong>chưa qua sử dụng</strong>, có phiếu mua hàng và hình ảnh chứng minh tình trạng (nếu đổi online).</li>
            <li>Đổi/trả online: <strong>Phí ship đồng giá 25.000đ</strong>. BoomBaby hỗ trợ miễn phí nếu lỗi do nhà sản xuất.</li>
            <li>Thời gian xử lý đổi online: <strong>3 – 5 ngày</strong> kể từ ngày tạo đơn đổi hàng.</li>
            <li>Sản phẩm đang khuyến mãi/giảm giá: <strong>không hỗ trợ đổi trả</strong>, trừ lỗi từ nhà sản xuất.</li>
            <li>Sản phẩm đổi mới cần có <strong>giá trị bằng hoặc cao hơn</strong> sản phẩm đã mua.</li>
            <li>Mỗi đơn hàng được hỗ trợ <strong>đổi 1 lần duy nhất</strong>, ngoại trừ trường hợp lỗi sản phẩm.</li>
          </ul>
        </section>

        <section>
          <h2>3. Chính sách bảo hành (giày dép)</h2>
          <ul>
            <li>BoomBaby hỗ trợ <strong>bảo hành miễn phí trong 30 ngày</strong> kể từ ngày nhận hàng cho các lỗi: bung keo, bung chỉ, bong đế.</li>
            <li>Sau 30 ngày hoặc lỗi do người sử dụng: không thuộc phạm vi bảo hành.</li>
            <li>Thời gian xử lý bảo hành: <strong>7 – 14 ngày làm việc</strong> kể từ khi nhận sản phẩm.</li>
            <li>Bảo hành online: phí đồng giá <strong>25.000đ</strong>.</li>
          </ul>
        </section>

        <section>
          <h2>4. Quy trình đổi trả / hoàn tiền</h2>
          <p>Liên hệ Hotline hoặc Email → Nhận hướng dẫn gửi hàng về kho → BoomBaby kiểm tra → Gửi hàng mới hoặc hoàn tiền trong <strong>5 – 7 ngày làm việc</strong>.</p>
        </section>

        <p className="bb-support__thanks">BoomBaby xin chân thành cảm ơn quý khách đã tin yêu và đồng hành!</p>

        <Link to="/" className="bb-support__back">← Quay lại trang chủ</Link>
      </div>
    </div>
  );
}

export default DoiTra;
