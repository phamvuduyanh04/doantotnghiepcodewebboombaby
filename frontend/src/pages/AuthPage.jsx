import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import "../components/AuthModal.css";
import "./AuthPage.css";

const API_BASE = "http://localhost:5000/api";

function AuthPage({ initialTab = "login" }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const returnTo = location.state?.returnTo || "/";

  const [tab, setTab] = useState(initialTab);
  const [forgotOpen, setForgotOpen] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotLink, setForgotLink] = useState("");

  const title = useMemo(() => (tab === "login" ? "Đăng nhập" : "Đăng ký"), [tab]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPassword);
      navigate(returnTo);
    } catch (err) {
      setLoginError(err.response?.data?.message || "Đăng nhập thất bại");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");
    setRegLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        name: regName,
        email: regEmail,
        password: regPassword,
      });
      setRegSuccess("Đăng ký thành công. Vui lòng đăng nhập.");
      setTab("login");
      setLoginEmail(regEmail);
      setLoginPassword("");
    } catch (err) {
      setRegError(err.response?.data?.message || "Đăng ký thất bại");
    } finally {
      setRegLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    const email = forgotEmail.trim();
    if (!email) return;
    setForgotLoading(true);
    setForgotMsg("");
    setForgotLink("");
    try {
      const res = await axios.post(`${API_BASE}/auth/forgot-password`, { email });
      setForgotMsg("Nếu email tồn tại, hệ thống đã tạo link đặt lại mật khẩu.");
      if (res.data?.resetLink) setForgotLink(res.data.resetLink);
    } catch (err) {
      setForgotMsg(err.response?.data?.message || "Không thể xử lý yêu cầu. Vui lòng thử lại.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="bb-authpage" aria-label={title}>
      <div className="bb-authpage__card bb-auth__card bb-auth__card--split">
        <div className="bb-auth__left" aria-hidden="true">
          <div className="bb-auth__poster" />
        </div>

        <div className="bb-auth__right">
          <div className="bb-auth__head">
            <button type="button" className="bb-auth__close" onClick={() => navigate("/")} aria-label="Đóng">
              ×
            </button>
          </div>

          {!forgotOpen ? (
            <div className="bb-auth__tabs">
              <button
                type="button"
                className={`bb-auth__tab ${tab === "login" ? "bb-auth__tab--active" : ""}`}
                onClick={() => setTab("login")}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className={`bb-auth__tab ${tab === "register" ? "bb-auth__tab--active" : ""}`}
                onClick={() => setTab("register")}
              >
                Đăng ký
              </button>
            </div>
          ) : (
            <div className="bb-auth__tabs bb-auth__tabs--single">
              <button type="button" className="bb-auth__tab bb-auth__tab--active" onClick={() => {}}>
                Quên mật khẩu
              </button>
              <button type="button" className="bb-auth__back" onClick={() => setForgotOpen(false)}>
                ← Quay lại
              </button>
            </div>
          )}

          {forgotOpen ? (
            <form className="bb-auth__form" onSubmit={handleForgot}>
              <p className="bb-auth__desc">Nhập email để nhận link đặt lại mật khẩu.</p>
              <label className="bb-auth__label">
                Email
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="bb-auth__input"
                  placeholder="Nhập Email"
                  autoFocus
                  required
                />
              </label>
              {forgotMsg ? <p className="bb-auth__hintline">{forgotMsg}</p> : null}
              {forgotLink ? (
                <div className="bb-auth__resetlink">
                  <a href={forgotLink} target="_blank" rel="noreferrer">
                    Mở link đặt lại mật khẩu
                  </a>
                </div>
              ) : null}
              <button type="submit" className="bb-auth__primary" disabled={forgotLoading}>
                {forgotLoading ? "Đang tạo link..." : "Tạo link đặt lại"}
              </button>
              <p className="bb-auth__hintline" style={{ marginTop: 0.25 }}>
                <button
                  type="button"
                  className="bb-auth__forgot"
                  onClick={() => {
                    setForgotOpen(false);
                    setTab("login");
                  }}
                >
                  Quay lại đăng nhập
                </button>
              </p>
            </form>
          ) : tab === "login" ? (
            <form className="bb-auth__form" onSubmit={handleLogin}>
              <label className="bb-auth__label">
                Email
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="bb-auth__input"
                  placeholder="Nhập Email"
                  autoFocus
                  required
                />
              </label>
              <label className="bb-auth__label">
                Mật khẩu
                <div className="bb-auth__input-wrap">
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="bb-auth__input"
                    placeholder="Nhập Mật khẩu"
                    required
                  />
                </div>
              </label>

              <div className="bb-auth__row">
                <span />
                <button
                  type="button"
                  className="bb-auth__forgot"
                  onClick={() => {
                    setForgotEmail(loginEmail || "");
                    setForgotOpen(true);
                    setLoginError("");
                  }}
                >
                  Quên mật khẩu?
                </button>
              </div>

              {loginError ? <p className="bb-auth__error">{loginError}</p> : null}
              <button type="submit" className="bb-auth__primary" disabled={loginLoading}>
                {loginLoading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
              {regSuccess ? <p className="bb-auth__hintline">{regSuccess}</p> : null}
            </form>
          ) : (
            <form className="bb-auth__form" onSubmit={handleRegister}>
              <label className="bb-auth__label">
                Họ tên
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="bb-auth__input"
                  placeholder="Nhập họ tên"
                  autoFocus
                  required
                />
              </label>
              <label className="bb-auth__label">
                Email
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="bb-auth__input"
                  placeholder="Nhập Email"
                  required
                />
              </label>
              <label className="bb-auth__label">
                Mật khẩu
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="bb-auth__input"
                  placeholder="Nhập Mật khẩu"
                  required
                />
              </label>

              {regError ? <p className="bb-auth__error">{regError}</p> : null}
              {regSuccess ? <p className="bb-auth__success">{regSuccess}</p> : null}
              <button type="submit" className="bb-auth__primary" disabled={regLoading}>
                {regLoading ? "Đang đăng ký..." : "Đăng ký"}
              </button>

              <p className="bb-auth__hintline" style={{ marginTop: 0.25 }}>
                Bạn đã có tài khoản?{" "}
                <button type="button" className="bb-auth__forgot" onClick={() => setTab("login")}>
                  Đăng nhập
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthPage;

