import { Link } from "react-router-dom";
import "./Support.css";

function GioiThieuBoombaby() {
  return (
    <div className="bb-support">
      <h1>Giới thiệu BoomBaby</h1>
      <div className="bb-support__content">
        <p className="bb-support__intro">
          BoomBaby là thương hiệu thời trang trẻ em hướng đến sự thoải mái, dễ mặc và phù hợp với từng hoạt động mỗi ngày của bé.
          Nội dung dưới đây được viết mới theo tham khảo cấu trúc thông tin phổ biến trên các website thời trang, không sao chép nguyên văn.
        </p>

        <section>
          <h2 id="cau-chuyen">Câu chuyện của BoomBaby</h2>
          <p>
            Chúng tôi tin rằng quần áo không chỉ để “đẹp”, mà còn phải giúp bé thoải mái khi vui chơi, học tập và vận động.
            Vì vậy, BoomBaby tập trung vào chất liệu mềm mại, form dễ mặc và thiết kế phù hợp nhiều dáng người.
          </p>
        </section>

        <section>
          <h2 id="tam-nhin">Tầm nhìn & Thương hiệu</h2>
          <p>
            Mục tiêu của BoomBaby là trở thành lựa chọn quen thuộc của phụ huynh khi tìm trang phục cho bé: bền bỉ theo thời gian,
            an tâm khi sử dụng và thể hiện được phong cách đáng yêu mỗi ngày.
          </p>
          <p>
            Giá trị cốt lõi: Tận tâm - Học hỏi - Đồng hành cùng gia đình.
          </p>
        </section>

        <section>
          <h2 id="phan-phoi">Hệ thống phân phối</h2>
          <p>
            BoomBaby cung cấp sản phẩm thông qua kênh bán hàng trực tuyến và hệ thống điểm bán/đối tác phân phối trong cả nước.
            Khách hàng có thể xem sản phẩm, đặt hàng và theo dõi trạng thái đơn nhanh chóng trên website.
          </p>
        </section>

        <section>
          <h2 id="tuyen-dung">Tuyển dụng BoomBaby</h2>
          <p>
            Nếu bạn yêu trẻ em và muốn đồng hành cùng một thương hiệu hướng đến trải nghiệm người dùng, hãy để lại thông tin.
            Bộ phận nhân sự sẽ phản hồi theo vị trí phù hợp.
          </p>
          <p>
            Liên hệ: <strong>hello@boombaby.vn</strong> (hoặc Hotline 0796 223 387).
          </p>
        </section>

        <section>
          <h2 id="dai-ly">Trở thành đại lý</h2>
          <p>
            BoomBaby luôn chào đón đối tác muốn cùng phát triển bền vững. Chương trình đại lý tập trung vào chính sách hỗ trợ
            bán hàng, danh mục sản phẩm theo mùa và hướng dẫn trưng bày/kinh doanh.
          </p>
          <p>
            Gửi yêu cầu hợp tác về email: <strong>hello@boombaby.vn</strong>.
          </p>
        </section>

        <Link to="/" className="bb-support__back">
          ← Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
}

export default GioiThieuBoombaby;

