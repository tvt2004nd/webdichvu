import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../userAccout/Login.css";
import { apiFetch } from "../../lib/apiLogin.js";

const WelcomeBackSection = () => (
  <div className="welcome-section">
    <h2 className="welcome-text">Chào mừng trở lại!</h2>
    <p className="welcome-subtext">Chúng tôi rất vui khi thấy bạn quay lại.</p>
  </div>
);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // ===== STATE =====
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [checkMailNoti, setCheckMailNoti] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ===== RESET FORM CHUNG =====
  const resetFormState = (keepEmail = false) => {
    if (!keepEmail) {
      setEmail("");
      localStorage.removeItem("email");
    }
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
    setResetSuccess(false);
    setCheckMailNoti(false);
    setIsLoading(false);
  };

  // Reset khi mở trang login
  useEffect(() => {
    resetFormState(false);
  }, []);

  // Khi có token trên URL (click link đặt lại mật khẩu từ email)
  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      // 👉 mỗi lần user bấm link reset trong mail, form sẽ được reset sạch
      resetFormState(false);
      setToken(urlToken);
      setShowForgot(false);
      setMessage("Vui lòng đặt lại mật khẩu mới của bạn.");
      setError("");
    } else {
      setToken("");
    }
  }, [searchParams]);

  // ===== LOGIN =====
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      const roles = data.roles.map((r) => r.authority);

      if (roles.includes("ROLE_ADMIN")) {
        setMessage("Đăng nhập admin thành công!");
      } else if (roles.includes("ROLE_CUSTOMER")) {
        setMessage("Đăng nhập thành công! Đang chuyển hướng về trang chủ...");
        setTimeout(() => {
          resetFormState(false);
          navigate("/", { replace: true });
        }, 800);
      } else {
        setMessage("Đăng nhập thành công! Đang chuyển hướng...");
        setTimeout(() => {
          resetFormState(false);
          navigate("/", { replace: true });
        }, 800);
      }
    } catch (err) {
      setPassword("");
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ===== QUÊN MẬT KHẨU: GỬI MAIL =====
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setCheckMailNoti(false);

    if (!email) {
      setError("Vui lòng nhập Email để đặt lại mật khẩu.");
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiFetch("/forgot-password", {
        method: "POST",
        body: { email },
      });

      setCheckMailNoti(true);
      setMessage(
        data.message ||
          "Đã gửi liên kết đặt lại mật khẩu đến Email của bạn! Vui lòng kiểm tra hòm thư."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ===== ĐẶT LẠI MẬT KHẨU =====
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResetSuccess(false);

    if (!newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ Mật khẩu mới và Xác nhận.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setIsLoading(true);

    try {
      const data = await apiFetch("/reset-password", {
        method: "POST",
        body: { token, newPassword },
      });

      setResetSuccess(true);
      setMessage(
        data.message ||
          "Đặt lại mật khẩu thành công! Bạn sẽ được chuyển hướng về trang đăng nhập."
      );

      setTimeout(() => {
        resetFormState(false);
        setShowForgot(false);
        setToken("");
        navigate("/login", { replace: true });
      }, 2000);
    } catch (err) {
      setError(err.message);
      setResetSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modern-split-container">
      <div className="form-pane">
        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        {/* ================== ĐẶT LẠI MẬT KHẨU (CÓ TOKEN) ================== */}
        {token ? (
          <>
            <h2 className="form-title">Đặt lại mật khẩu</h2>
            {!resetSuccess ? (
              <form
                onSubmit={handleResetPassword}
                className="modern-auth-form"
                autoComplete="off"
              >
                {/* Fake field để hạn chế chrome lưu mật khẩu */}
                <input
                  type="text"
                  name="fakeuser"
                  autoComplete="username"
                  style={{ display: "none" }}
                />
                <input
                  type="password"
                  name="fakepass"
                  autoComplete="current-password"
                  style={{ display: "none" }}
                />

                <div className="input-group">
                  <input
                    type="password"
                    name="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mật khẩu mới"
                    required
                    className="modern-input-field"
                    autoComplete="new-password"
                  />
                </div>
                <div className="input-group">
                  <input
                    type="password"
                    name="confirm-new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Xác nhận mật khẩu mới"
                    required
                    className="modern-input-field"
                    autoComplete="new-password"
                  />
                </div>
                <button
                  type="submit"
                  className="modern-action-btn"
                  disabled={isLoading}
                >
                  {isLoading ? "Đang đổi..." : "Đổi mật khẩu"}
                </button>
              </form>
            ) : null}
            {!resetSuccess && (
              <div className="form-footer-links">
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(false);
                    setShowForgot(false);
                    setToken("");
                    navigate("/login", { replace: true });
                  }}
                >
                  Quay lại Đăng nhập
                </span>
              </div>
            )}
          </>
        ) : showForgot ? (
          /* ================== QUÊN MẬT KHẨU ================== */
          <>
            <h2 className="form-title">Quên mật khẩu</h2>
            {!checkMailNoti && (
              <form
                onSubmit={handleForgotPassword}
                className="modern-auth-form"
                autoComplete="off"
              >
                {/* Fake field chống autofill */}
                <input
                  type="text"
                  name="fakeuser"
                  autoComplete="username"
                  style={{ display: "none" }}
                />
                <input
                  type="password"
                  name="fakepass"
                  autoComplete="current-password"
                  style={{ display: "none" }}
                />

                <div className="input-group">
                  <input
                    type="email"
                    name="forgot-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập Email đã đăng ký"
                    required
                    className="modern-input-field"
                    autoComplete="off"
                  />
                </div>
                <button
                  type="submit"
                  className="modern-action-btn"
                  disabled={isLoading}
                >
                  {isLoading ? "Đang gửi..." : "Gửi liên kết đặt lại"}
                </button>
              </form>
            )}
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  resetFormState(true); // giữ email nếu bạn muốn
                  setShowForgot(false);
                  setToken("");
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          /* ================== ĐĂNG NHẬP ================== */
          <>
            <h2 className="form-title">Đăng nhập</h2>
            <form
              onSubmit={handleLogin}
              className="modern-auth-form"
              autoComplete="off"
            >
              {/* Trường fake để đánh lừa autofill & hạn chế popup lưu mật khẩu */}
              <input
                type="text"
                name="fakeuser"
                autoComplete="username"
                style={{ display: "none" }}
              />
              <input
                type="password"
                name="fakepass"
                autoComplete="current-password"
                style={{ display: "none" }}
              />

              <div className="input-group">
                <input
                  type="email"
                  name="login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="modern-input-field"
                  autoComplete="off"
                />
              </div>
              <div className="input-group">
                <input
                  type="password"
                  name="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu"
                  required
                  className="modern-input-field"
                  autoComplete="new-password"
                />
              </div>
              <button
                type="submit"
                className="modern-action-btn"
                disabled={isLoading}
              >
                {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
            </form>
            <div className="form-footer-links">
              <p>
                Chưa có tài khoản?{" "}
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(false);
                    setShowForgot(false);
                    setToken("");
                    navigate("/register");
                  }}
                >
                  Đăng ký
                </span>
              </p>
              <p>
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(true); // giữ email
                    setShowForgot(true);
                    setToken("");
                  }}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        )}
      </div>
      <WelcomeBackSection />
    </div>
  );
}
