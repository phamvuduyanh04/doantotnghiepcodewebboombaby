import { Link } from "react-router-dom";
import "./Support.css";

function HuongDanGiatSay() {
  return (
    <div className="bb-support">
      <h1>Hướng dẫn giặt sấy</h1>
      <div className="bb-support__content">
        <p className="bb-support__intro">
          Gợi ý bảo quản để giữ màu bền và hạn chế hư hỏng (nội dung viết mới, tham khảo best-practice phổ biến).
        </p>

        <section>
          <h2>1. Chuẩn bị trước khi giặt</h2>
          <ul>
            <li>Phân loại theo màu (quần áo sáng/tối) và theo chất liệu.</li>
            <li>Lộn trái quần áo để hạn chế bạc màu mặt in/thêu.</li>
            <li>Nếu có vết bẩn, xử lý sớm bằng nước giặt loãng trước khi giặt toàn bộ.</li>
          </ul>
        </section>

        <section>
          <h2>2. Giặt máy / giặt tay</h2>
          <ul>
            <li>
              <strong>Giặt máy:</strong> chọn chế độ giặt nhẹ, nhiệt độ khoảng 30–40°C, hạn chế quay mạnh.
            </li>
            <li>
              <strong>Giặt tay:</strong> hòa tan nước giặt trong nước ấm nhẹ, chà nhẹ vùng bẩn rồi xả kỹ.
            </li>
            <li>Ưu tiên nước giặt dịu nhẹ cho quần áo trẻ em; hạn chế dùng chất tẩy mạnh.</li>
          </ul>
        </section>

        <section>
          <h2>3. Phơi / sấy</h2>
          <ul>
            <li>Phơi nơi thoáng mát, tránh nắng gắt kéo dài để hạn chế phai màu.</li>
            <li>Nếu sấy, chọn nhiệt độ thấp và giảm thời gian sấy.</li>
            <li>Tránh đặt đồ in/ thêu tiếp xúc trực tiếp với nhiệt quá cao.</li>
          </ul>
        </section>

        <section>
          <h2>4. Lưu ý quan trọng</h2>
          <ul>
            <li>Luôn đọc ký hiệu giặt trên tem sản phẩm nếu có.</li>
            <li>Không ngâm quá lâu với các loại đồ dễ ra màu.</li>
            <li>Không dùng bàn chải cứng lên vùng in/thêu.</li>
          </ul>
        </section>

        <Link to="/" className="bb-support__back">
          ← Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
}

export default HuongDanGiatSay;

