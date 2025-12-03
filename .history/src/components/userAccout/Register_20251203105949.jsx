import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../userAccout/Login.css";
import { apiFetch } from "../../lib/apiLogin";

const WelcomeNewUserSection = () => (
  <div className="auth-welcome">
    <h2 className="auth-welcome-title">Chào mừng bạn!</h2>
    <p className="auth-welcome-sub">
      Tạo tài khoản ngay để nhận ưu đãi thời trang độc quyền.
    </p>
  </div>
);

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
  };

  useEffect(() => {
    resetForm();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    try {
      await apiFetch("/register", {
        method: "POST",
        body: { name, email, password },
      });

      setMessage("Đăng ký thành công! Chuyển đến trang đăng nhập...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-form-pane">
          <h2 className="auth-title">Tạo tài khoản</h2>

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          <form className="auth-form" onSubmit={handleRegister}>
            <input
              className="auth-input"
              type="text"
              placeholder="Họ và Tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              className="auth-input"
              type="email"
              placeholder="Địa chỉ Email"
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

            <input
              className="auth-input"
              type="password"
              placeholder="Xác nhận mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button className="auth-btn">Đăng ký</button>

            <div className="auth-links">
              <span onClick={() => navigate("/login")}>
                Đã có tài khoản? Đăng nhập
              </span>
            </div>
          </form>
        </div>

        <WelcomeNewUserSection />
      </div>
    </div>
  );
}
