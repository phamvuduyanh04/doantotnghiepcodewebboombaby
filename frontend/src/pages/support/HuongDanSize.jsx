import { Link } from "react-router-dom";
import "./Support.css";

function HuongDanSize() {
  return (
    <div className="bb-support">
      <h1>Hướng dẫn chọn size quần áo, phụ kiện trẻ em</h1>
      <div className="bb-support__content">
        <p className="bb-support__intro">
          Dưới đây là hướng dẫn chọn size theo từng nhóm sản phẩm (1–14 tuổi). Mỗi sản phẩm có thể có bảng size riêng, quý khách xem thêm tại trang chi tiết sản phẩm hoặc liên hệ Hotline để được tư vấn.
        </p>

        {/* Bảng size chung */}
        <section>
          <h2>Bảng size chung (theo chiều cao)</h2>
          <p>Đo chiều cao từ đỉnh đầu đến gót chân (bé đứng thẳng). Vòng ngực đo qua hai nách; vòng eo và mông đo chỗ nhỏ nhất / lớn nhất.</p>
          <div className="bb-support__table-wrap">
            <table className="bb-support__table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Chiều cao (cm)</th>
                  <th>Tuổi tham khảo</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>S</td><td>90–100</td><td>2–3 tuổi</td></tr>
                <tr><td>M</td><td>100–110</td><td>4–5 tuổi</td></tr>
                <tr><td>L</td><td>110–120</td><td>6–7 tuổi</td></tr>
                <tr><td>XL</td><td>120–130</td><td>8–10 tuổi</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>1. Cách chọn size áo (1–14 tuổi)</h2>
          <h3>1.1 Áo cho bé gái</h3>
          <ul>
            <li><strong>Áo thun ôm:</strong> Chọn đúng size theo bảng; nếu bé hơi mập nên lên 1 size.</li>
            <li><strong>Áo thun rộng / thường:</strong> Có thể chọn size theo chiều cao hoặc size bé đang mặc thoải mái.</li>
          </ul>
          <h3>1.2 Áo cho bé trai</h3>
          <ul>
            <li><strong>Áo sơ mi:</strong> Ưu tiên đo vòng ngực và chiều dài tay; so với bảng size từng sản phẩm.</li>
            <li><strong>Áo thun rộng / thường:</strong> Chọn theo chiều cao hoặc size đang dùng.</li>
          </ul>
          <h3>1.3 Áo unisex (áo khoác, áo thun)</h3>
          <ul>
            <li><strong>Áo khoác:</strong> Nên chọn size rộng hơn 1 size so với áo trong để mặc được lớp bên trong.</li>
            <li><strong>Áo thun ôm tay dài / rộng:</strong> Theo bảng size chung hoặc bảng riêng trên từng sản phẩm.</li>
          </ul>
        </section>

        <section>
          <h2>2. Cách chọn size quần (1–14 tuổi)</h2>
          <h3>2.1 Quần bé gái</h3>
          <ul>
            <li><strong>Quần Kaki/Jean:</strong> Form dài tiêu chuẩn hoặc ống chun — chọn theo vòng eo và chiều cao.</li>
            <li><strong>Quần Legging (dài / lửng):</strong> Thường co giãn tốt; chọn theo chiều cao hoặc size S/M/L.</li>
            <li><strong>Quần short (ngắn / thường):</strong> Theo bảng size chung, chú ý vòng eo nếu có dây.</li>
          </ul>
          <h3>2.2 Quần bé trai</h3>
          <ul>
            <li><strong>Quần dài Kaki/Jean:</strong> Có bo chun hoặc không — đo vòng eo và dài chân; so bảng từng sản phẩm.</li>
            <li><strong>Quần short Kaki/Jean hoặc thun:</strong> Chọn theo chiều cao và vòng eo.</li>
          </ul>
        </section>

        <section>
          <h2>3. Cách chọn size đầm, váy, yếm (1–14 tuổi)</h2>
          <ul>
            <li><strong>Chân váy:</strong> Form chữ A hoặc form xoè — thường chọn theo vòng eo và chiều dài váy.</li>
            <li><strong>Đầm váy:</strong> Theo chiều cao và vòng ngực; một số mẫu có form rộng nên có thể chọn đúng size.</li>
            <li><strong>Yếm:</strong> Chọn theo chiều cao và vòng ngực; kiểm tra bảng size từng sản phẩm.</li>
          </ul>
        </section>

        <section>
          <h2>4. Cách chọn size đồ bộ (1–14 tuổi)</h2>
          <ul>
            <li><strong>Đồ bộ dài tay / ngắn tay:</strong> Thường chọn theo chiều cao; đồ bộ form rộng có thể chọn đúng size hoặc lên 1 size nếu muốn mặc lâu.</li>
          </ul>
        </section>

        <section>
          <h2>5. Cách chọn size quần chip (1–14 tuổi)</h2>
          <p>Chọn theo cân nặng và vòng eo; xem bảng size trên từng sản phẩm vì mỗi nhãn có thể khác nhau.</p>
        </section>

        <section>
          <h2>6. Cách chọn size giày (1–14 tuổi)</h2>
          <ul>
            <li><strong>Giày búp bê / sneaker / tập đi:</strong> Đo chiều dài bàn chân (cm); so với bảng size giày từng sản phẩm (thường có size 18–28 tương ứng tuổi).</li>
            <li><strong>Giày sandal bé gái / bé trai:</strong> Tương tự, đo chân và chọn size theo bảng; nên chừa 0,5–1 cm để bé đi thoải mái.</li>
          </ul>
          <p>Khi không chắc chắn, nên đo lại vòng ngực, eo, chiều cao và đối chiếu bảng size trên trang chi tiết sản phẩm hoặc gọi Hotline: 0796 223 387.</p>
        </section>

        <Link to="/" className="bb-support__back">← Quay lại trang chủ</Link>
      </div>
    </div>
  );
}

export default HuongDanSize;
