import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const WelcomeNewUserSection = () => (
  <div className="welcome-section">
    <h2 className="welcome-text">Bắt đầu hành trình của bạn!</h2>
    <p className="welcome-subtext">
      Đăng ký ngay để truy cập hệ thống quản lý học tập và phát triển bản thân.
    </p>
  </div>
);

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // ✅ Reset form hoàn toàn (tránh autofill)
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

    // Một số trình duyệt autofill sau 200ms → reset lại lần nữa
    const timer = setTimeout(() => resetForm(), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(
          errorData.message || "Đăng ký thất bại. Email có thể đã được sử dụng."
        );
      }

      setMessage("Đăng ký thành công! Đang chuyển đến trang Đăng nhập...");
      setTimeout(() => {
        resetForm();
        navigate("/");
      }, 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modern-split-container">
      <div className="form-pane">
        <h2 className="form-title">Tạo Tài khoản</h2>
        <form
          onSubmit={handleRegister}
          className="modern-auth-form register-form"
          autoComplete="off" // ✅ Ngăn autofill toàn form
        >
          {/* Trường giả để đánh lừa autofill */}
          <input
            type="text"
            name="fakeusernameremembered"
            style={{ display: "none" }}
          />
          <input
            type="password"
            name="fakepasswordremembered"
            style={{ display: "none" }}
          />

          <div className="input-group">
            <input
              type="text"
              placeholder="Họ và Tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="modern-input-field"
              autoComplete="new-name"
            />
          </div>

          <div className="input-group">
            <input
              type="email"
              placeholder="Địa chỉ Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="modern-input-field"
              autoComplete="new-email"
            />
          </div>

          <div className="input-group">
            <input
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="modern-input-field"
              autoComplete="new-password"
            />
          </div>

          <div className="input-group">
            <input
              type="password"
              placeholder="Xác nhận Mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="modern-input-field"
              autoComplete="new-password"
            />
          </div>

          {error && <p className="error-text">{error}</p>}
          {message && <p className="success-text">{message}</p>}

          <button type="submit" className="modern-action-btn">
            Đăng ký
          </button>
        </form>

        <div className="form-footer-links">
          <p>
            Đã có tài khoản?{" "}
            <span className="modern-link" onClick={() => navigate("/")}>
              Đăng nhập ngay
            </span>
          </p>
        </div>
      </div>

      <WelcomeNewUserSection />
    </div>
  );
}

export default Register;
