import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../userAccout/Login.css";
import { apiFetch } from "../../lib/apiLogin.js";

const WelcomeBackSection = () => (
  <div className="auth-welcome">
    <h2 className="auth-welcome-title">Chào mừng trở lại!</h2>
    <p className="auth-welcome-sub">
      Mua sắm thời trang theo phong cách của bạn!
    </p>
  </div>
);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // ===== STATE =====
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Quên mật khẩu
  const [showForgot, setShowForgot] = useState(false);
  const [checkMailNoti, setCheckMailNoti] = useState(false);

  // Reset mật khẩu
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // ===== RESET FORM =====
  const resetFormState = () => {
    setEmail("");
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage("");
    setError("");
    setCheckMailNoti(false);
    setShowForgot(false);
    setResetSuccess(false);
  };

  useEffect(() => {
    resetFormState();
  }, []);

  // ===== CHECK TOKEN TRONG URL =====
  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      setToken(urlToken);
      resetFormState();
      setMessage("Vui lòng đặt lại mật khẩu mới.");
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
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      localStorage.setItem("token", res.token);
      localStorage.setItem("email", res.email);
      localStorage.setItem("roles", JSON.stringify(res.roles));

      const roles = res.roles.map((r) => r.authority);

      if (roles.includes("ROLE_CUSTOMER")) {
        navigate("/", { replace: true });
      } else if (roles.includes("ROLE_ADMIN")) {
        setMessage("Đăng nhập Admin thành công!");
      }
    } catch (err) {
      setError(err.message);
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };

  // ===== GỬI EMAIL QUÊN MẬT KHẨU =====
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    setIsLoading(true);
    try {
      await apiFetch("/forgot-password", {
        method: "POST",
        body: { email },
      });

      setCheckMailNoti(true);
      setMessage("Liên kết đặt lại mật khẩu đã được gửi đến email!");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ===== ĐỔI MẬT KHẨU =====
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ 2 mật khẩu.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setIsLoading(true);
    try {
      await apiFetch("/reset-password", {
        method: "POST",
        body: { token, newPassword },
      });

      setResetSuccess(true);
      setMessage("Đặt lại mật khẩu thành công!");

      setTimeout(() => {
        resetFormState();
        navigate("/login", { replace: true });
      }, 1800);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================
  //                      RENDER GIAO DIỆN
  // ============================================================
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-form-pane">
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          {/* ================= RESET MẬT KHẨU ================= */}
          {token ? (
            <>
              <h2 className="auth-title">Đặt lại mật khẩu</h2>
              {!resetSuccess && (
                <form className="auth-form" onSubmit={handleResetPassword}>
                  <input
                    type="password"
                    className="auth-input"
                    placeholder="Mật khẩu mới"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <input
                    type="password"
                    className="auth-input"
                    placeholder="Xác nhận mật khẩu"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />

                  <button className="auth-btn" disabled={isLoading}>
                    {isLoading ? "Đang đổi..." : "Đổi mật khẩu"}
                  </button>
                </form>
              )}
              <span
                className="auth-link-text"
                onClick={() => {
                  resetFormState();
                  navigate("/login");
                }}
              >
                Quay lại đăng nhập
              </span>
            </>
          ) : showForgot ? (
            <>
              {/* ================= QUÊN MẬT KHẨU ================= */}
              <h2 className="auth-title">Quên mật khẩu</h2>
              {!checkMailNoti && (
                <form className="auth-form" onSubmit={handleForgotPassword}>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="Nhập email đăng ký"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button className="auth-btn">
                    {isLoading ? "Đang gửi..." : "Gửi liên kết"}
                  </button>
                </form>
              )}

              <span
                className="auth-link-text"
                onClick={() => {
                  resetFormState();
                  setShowForgot(false);
                }}
              >
                Quay lại đăng nhập
              </span>
            </>
          ) : (
            <>
              {/* ================= ĐĂNG NHẬP ================= */}
              <h2 className="auth-title">Đăng nhập</h2>

              <form className="auth-form" onSubmit={handleLogin}>
                <input
                  className="auth-input"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <input
                  className="auth-input"
                  type="password"
                  placeholder="Mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button className="auth-btn" disabled={isLoading}>
                  {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>
              </form>

              <div className="auth-links">
                <span onClick={() => navigate("/register")}>
                  Chưa có tài khoản? Đăng ký
                </span>
                <span onClick={() => setShowForgot(true)}>Quên mật khẩu?</span>
              </div>
            </>
          )}
        </div>

        <WelcomeBackSection />
      </div>
    </div>
  );
}
