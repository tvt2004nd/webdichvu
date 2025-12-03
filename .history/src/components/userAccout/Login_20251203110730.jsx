import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";
import { apiFetch } from "../../lib/apiLogin";

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // ---------------- STATE ----------------
  const [mode, setMode] = useState("login"); // login | forgot | reset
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
    setError("");
    setMessage("");
    setLoading(false);
  };

  // ---------------- HANDLE RESET MODE ----------------
  useEffect(() => {
    if (token) {
      resetForm();
      setMode("reset");
      setMessage("Vui lòng nhập mật khẩu mới.");
    }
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
      localStorage.setItem("roles", JSON.stringify(data.roles));

      const role = data.roles[0]?.authority;

      if (role === "ROLE_ADMIN") {
        setMessage("Đăng nhập admin thành công!");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- FORGOT PASSWORD ----------------
  const forgotSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const data = await apiFetch("/forgot-password", {
        method: "POST",
        body: { email },
      });

      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- RESET PASSWORD ----------------
  const resetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPass !== confirmPass) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    try {
      const data = await apiFetch("/reset-password", {
        method: "POST",
        body: { token, newPassword: newPass },
      });

      setMessage(data.message);

      setTimeout(() => {
        resetForm();
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* LEFT FORM */}
        <div className="auth-box">
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          {mode === "login" && !token && (
            <>
              <h2 className="auth-title">Đăng nhập</h2>
              <form onSubmit={loginSubmit} autoComplete="off">
                <input type="text" style={{ display: "none" }} />
                <input type="password" style={{ display: "none" }} />

                <input
                  type="email"
                  className="auth-input"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                />

                <input
                  type="password"
                  className="auth-input"
                  placeholder="Mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />

                <button className="auth-btn">
                  {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>
              </form>

              <p
                className="auth-link"
                onClick={() => {
                  resetForm();
                  setMode("forgot");
                }}
              >
                Quên mật khẩu?
              </p>

              <p className="auth-link" onClick={() => navigate("/register")}>
                Chưa có tài khoản? Đăng ký
              </p>
            </>
          )}

          {mode === "forgot" && (
            <>
              <h2 className="auth-title">Quên mật khẩu</h2>
              <form onSubmit={forgotSubmit} autoComplete="off">
                <input type="text" style={{ display: "none" }} />

                <input
                  type="email"
                  className="auth-input"
                  placeholder="Nhập email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                />

                <button className="auth-btn">
                  {loading ? "Đang gửi..." : "Gửi liên kết đặt lại"}
                </button>
              </form>

              <p
                className="auth-link"
                onClick={() => {
                  resetForm();
                  setMode("login");
                }}
              >
                Quay lại đăng nhập
              </p>
            </>
          )}

          {mode === "reset" && (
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
                />

                <input
                  type="password"
                  className="auth-input"
                  placeholder="Xác nhận mật khẩu"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  autoComplete="new-password"
                />

                <button className="auth-btn">Đổi mật khẩu</button>
              </form>
            </>
          )}
        </div>

        {/* RIGHT BANNER */}
        <div className="auth-banner">
          <h1 className="auth-banner-title">TEEZ.LO</h1>
          <p className="auth-banner-text">Thời trang – Cá tính – Phong cách</p>
        </div>
      </div>
    </div>
  );
}
