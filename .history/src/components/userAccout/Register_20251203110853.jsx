// src/components/userAccout/Register.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { apiFetch } from "../../lib/apiLogin";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPass("");
    setConfirm("");
    setMessage("");
    setError("");
    setLoading(false);
  };

  useEffect(() => {
    resetForm();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirm) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/register", {
        method: "POST",
        body: { name, email, password },
      });

      setMessage("Đăng ký thành công! Đang chuyển đến trang đăng nhập...");
      setTimeout(() => {
        resetForm();
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(err.message || "Đăng ký thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* LEFT FORM */}
        <div className="auth-box">
          <h2 className="auth-title">Đăng ký tài khoản</h2>

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          <form onSubmit={submit} autoComplete="off">
            <input type="text" style={{ display: "none" }} />

            <input
              className="auth-input"
              placeholder="Họ và tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
            />

            <input
              className="auth-input"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              required
            />

            <input
              className="auth-input"
              placeholder="Mật khẩu"
              type="password"
              value={password}
              onChange={(e) => setPass(e.target.value)}
              autoComplete="new-password"
              required
            />

            <input
              className="auth-input"
              placeholder="Xác nhận mật khẩu"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />

            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? "Đang đăng ký..." : "Đăng ký"}
            </button>
          </form>

          <p
            className="auth-link"
            onClick={() => {
              resetForm();
              navigate("/login");
            }}
          >
            Đã có tài khoản? Đăng nhập
          </p>
        </div>

        {/* RIGHT BANNER */}
        <div className="auth-banner">
          <h1 className="auth-banner-title">TEEZ.LO</h1>
          <p className="auth-banner-text">Gia nhập cộng đồng yêu thời trang</p>
        </div>
      </div>
    </div>
  );
}
