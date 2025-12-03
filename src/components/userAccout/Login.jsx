// src/components/userAccout/Login.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";
import { apiFetch } from "../../lib/apiLogin";

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // ---------------- STATE ----------------
  const [mode, setMode] = useState("login"); // "login" | "forgot" | "reset"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = params.get("token");

  // ---------------- RESET FORM ----------------
  const resetForm = () => {
    setEmail("");
    setPassword("");
    setNewPass("");
    setConfirmPass("");
    setMessage("");
    setError("");
    setLoading(false);
  };

  // Khi có token trên URL (click link trong email)
  useEffect(() => {
    if (token) {
      resetForm();
      setMode("reset");
      setMessage("Vui lòng nhập mật khẩu mới.");
    } else {
      // nếu không có token mà đang ở mode reset → đưa về login
      setMode((prev) => (prev === "reset" ? "login" : prev));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ---------------- LOGIN ----------------
  const loginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("roles", JSON.stringify(data.roles || []));

      const roles = (data.roles || []).map((r) => r.authority);
      if (roles.includes("ROLE_ADMIN")) {
        setMessage("Đăng nhập admin thành công!");
      } else {
        setMessage("Đăng nhập thành công! Đang chuyển về trang chủ...");
        setTimeout(() => {
          resetForm();
          navigate("/", { replace: true });
        }, 800);
      }
    } catch (err) {
      setError(err.message || "Đăng nhập thất bại.");
      setPassword("");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- FORGOT PASSWORD ----------------
  const forgotSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!email) {
      setError("Vui lòng nhập email để đặt lại mật khẩu.");
      return;
    }
    setLoading(true);

    try {
      const data = await apiFetch("/forgot-password", {
        method: "POST",
        body: { email },
      });
      setMessage(
        data.message ||
          "Đã gửi liên kết đặt lại mật khẩu đến email của bạn. Vui lòng kiểm tra hòm thư."
      );
    } catch (err) {
      setError(err.message || "Không thể gửi email đặt lại mật khẩu.");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- RESET PASSWORD ----------------
  const resetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!newPass || !confirmPass) {
      setError("Vui lòng nhập đầy đủ mật khẩu mới và xác nhận.");
      return;
    }
    if (newPass !== confirmPass) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch("/reset-password", {
        method: "POST",
        body: { token, newPassword: newPass },
      });

      setMessage(
        data.message ||
          "Đặt lại mật khẩu thành công! Đang chuyển sang đăng nhập..."
      );
      setTimeout(() => {
        resetForm();
        setMode("login");
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(err.message || "Không thể đặt lại mật khẩu.");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- UI ----------------
  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* LEFT: FORM */}
        <div className="auth-box">
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          {/* LOGIN */}
          {mode === "login" && !token && (
            <>
              <h2 className="auth-title">Đăng nhập</h2>
              <form onSubmit={loginSubmit} autoComplete="off">
                {/* fake input để giảm popup lưu mật khẩu */}
                <input type="text" style={{ display: "none" }} />
                <input type="password" style={{ display: "none" }} />

                <input
                  type="email"
                  className="auth-input"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  required
                />

                <input
                  type="password"
                  className="auth-input"
                  placeholder="Mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>
              </form>

              <p
                className="auth-link"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setPassword("");
                  setMode("forgot");
                }}
              >
                Quên mật khẩu?
              </p>

              <p
                className="auth-link"
                onClick={() => {
                  resetForm();
                  navigate("/register");
                }}
              >
                Chưa có tài khoản? Đăng ký
              </p>
            </>
          )}

          {/* FORGOT PASSWORD */}
          {mode === "forgot" && !token && (
            <>
              <h2 className="auth-title">Quên mật khẩu</h2>
              <form onSubmit={forgotSubmit} autoComplete="off">
                <input type="text" style={{ display: "none" }} />

                <input
                  type="email"
                  className="auth-input"
                  placeholder="Nhập email đã đăng ký"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  required
                />

                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? "Đang gửi..." : "Gửi liên kết đặt lại"}
                </button>
              </form>

              <p
                className="auth-link"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setMode("login");
                }}
              >
                Quay lại đăng nhập
              </p>
            </>
          )}

          {/* RESET PASSWORD */}
          {mode === "reset" && token && (
            <>
              <h2 className="auth-title">Đặt lại mật khẩu</h2>
              <form onSubmit={resetSubmit} autoComplete="off">
                <input type="text" style={{ display: "none" }} />

                <input
                  type="password"
                  className="auth-input"
                  placeholder="Mật khẩu mới"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <input
                  type="password"
                  className="auth-input"
                  placeholder="Xác nhận mật khẩu"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? "Đang đổi..." : "Đổi mật khẩu"}
                </button>
              </form>
            </>
          )}
        </div>

        {/* RIGHT: BANNER */}
        <div className="auth-banner">
          <h1 className="auth-banner-title">TEEZ.LO</h1>
          <p className="auth-banner-text">Thời trang • Cá tính • Phong cách</p>
        </div>
      </div>
    </div>
  );
}
