import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import "./ResetPassword.css";

const API_BASE = "http://localhost:5000/api";

function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();

  const tokenOk = useMemo(() => token && token.length >= 16, [token]);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!tokenOk) {
      setMsg("Link đặt lại mật khẩu không hợp lệ.");
      return;
    }
    if (pw.length < 6) {
      setMsg("Mật khẩu tối thiểu 6 ký tự.");
      return;
    }
    if (pw !== pw2) {
      setMsg("Mật khẩu nhập lại không khớp.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/reset-password`, { token, newPassword: pw });
      setMsg("Đặt lại mật khẩu thành công. Bạn có thể đăng nhập lại.");
      setTimeout(() => navigate("/"), 800);
    } catch (err) {
      setMsg(err.response?.data?.message || "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bb-reset">
      <div className="bb-reset__card">
        <h1>Đặt lại mật khẩu</h1>
        <p>Nhập mật khẩu mới cho tài khoản của bạn.</p>

        {!tokenOk ? (
          <div className="bb-reset__invalid">
            Link không hợp lệ hoặc thiếu token.
          </div>
        ) : (
          <form onSubmit={submit} className="bb-reset__form">
            <label>
              Mật khẩu mới
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Nhập mật khẩu mới" />
            </label>
            <label>
              Nhập lại mật khẩu
              <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Nhập lại mật khẩu" />
            </label>
            <button type="submit" className="bb-btn-primary" disabled={loading}>
              {loading ? "Đang lưu..." : "Lưu mật khẩu"}
            </button>
          </form>
        )}

        {msg ? <p className="bb-reset__msg">{msg}</p> : null}
      </div>
    </div>
  );
}

export default ResetPassword;

