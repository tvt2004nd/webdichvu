import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../userAccout/Login.css";
import { apiFetch } from "../../lib/apiLogin";

const WelcomeNewUserSection = () => (
  <div className="auth-welcome">
    <h2 className="auth-welcome-title">Tạo tài khoản mới!</h2>
    <p className="auth-welcome-sub">
      Nhận ưu đãi độc quyền dành riêng cho thành viên.
    </p>
  </div>
);

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const resetAll = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
  };

  useEffect(() => resetAll(), []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    try {
      await apiFetch("/register", {
        method: "POST",
        body: { name, email, password },
      });

      setMessage("Đăng ký thành công! Chuyển sang đăng nhập...");
      setTimeout(() => {
        resetAll();
        navigate("/login");
      }, 1200);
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
              placeholder="Họ và tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              className="auth-input"
              type="email"
              placeholder="Địa chỉ email"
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
              <span
                onClick={() => {
                  resetAll();
                  navigate("/login");
                }}
              >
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
