import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import "./AuthModal.css";

const API_BASE = "http://localhost:5000/api";

function AuthModal({ open, onClose, defaultTab = "login" }) {
  const { login } = useAuth();
  const [tab, setTab] = useState(defaultTab);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotLink, setForgotLink] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const title = useMemo(() => (tab === "login" ? "Đăng nhập" : "Đăng ký"), [tab]);

  useEffect(() => {
    if (!open) return;
    setTab(defaultTab);
    setLoginError("");
    setRegError("");
    setRegSuccess("");
    setForgotOpen(false);
    setForgotLoading(false);
    setForgotMsg("");
    setForgotLink("");
  }, [open, defaultTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPassword);
      onClose?.();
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
        phone: regPhone,
        password: regPassword,
      });
      setRegSuccess("Đăng ký thành công. Bạn có thể đăng nhập ngay.");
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
    <div className="bb-auth" role="dialog" aria-modal="true" aria-label={title} onMouseDown={onClose}>
      <div className="bb-auth__card bb-auth__card--split" onMouseDown={(e) => e.stopPropagation()}>
        <div className="bb-auth__left" aria-hidden="true">
          <div className="bb-auth__poster" />
        </div>

        <div className="bb-auth__right">
          <div className="bb-auth__head">
            <button type="button" className="bb-auth__close" onClick={onClose} aria-label="Đóng">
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
                Số điện thoại
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="bb-auth__input"
                  placeholder="Nhập số điện thoại"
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
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthModal;

