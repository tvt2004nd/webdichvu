import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../userAccout/Login.css";
import { apiFetch } from "../../lib/apiLogin.js";

const WelcomeBackSection = () => (
  <div className="auth-welcome">
    <h2 className="auth-welcome-title">Chào mừng trở lại!</h2>
    <p className="auth-welcome-sub">
      Hãy tiếp tục cập nhật phong cách thời trang của bạn.
    </p>
  </div>
);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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

  useEffect(() => {
    resetFormState(false);
  }, []);

  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      setToken(urlToken);
      setShowForgot(false);
      resetFormState(false);
      setMessage("Vui lòng đặt lại mật khẩu mới của bạn.");
      setError("");
    } else {
      setToken("");
    }
  }, [searchParams]);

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
        // ADMIN
        setMessage("Đăng nhập admin thành công!");
      } else if (roles.includes("ROLE_CUSTOMER")) {
        setMessage("Đăng nhập thành công! Đang chuyển hướng về trang chủ...");
        setTimeout(() => navigate("/", { replace: true }), 800);
      }
    } catch (err) {
      setPassword("");
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-form-pane">
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          {!token ? (
            <>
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

                <div className="auth-links">
                  <span onClick={() => navigate("/register")}>
                    Chưa có tài khoản? Đăng ký
                  </span>
                  <span onClick={() => setShowForgot(true)}>
                    Quên mật khẩu?
                  </span>
                </div>
              </form>
            </>
          ) : (
            <>
              <h2 className="auth-title">Đặt lại mật khẩu</h2>
              {/* FORM RESET */}
            </>
          )}
        </div>

        <WelcomeBackSection />
      </div>
    </div>
  );
}
