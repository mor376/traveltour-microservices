import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getCurrentUser, loginMock } from "../../services/authService.js";

export default function LoginPage() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (currentUser) {
    return <Navigate to={currentUser.role === "Admin" ? "/admin" : "/home"} replace />;
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const user = loginMock(username, password);
    if (!user) {
      setError("Tên đăng nhập hoặc mật khẩu không đúng.");
      return;
    }
    navigate(user.role === "Admin" ? "/admin" : "/home", { replace: true });
  }

  return (
    <main className="page-wrap">
      <section className="panel admin-form" style={{ maxWidth: 420, margin: "48px auto" }}>
        <div className="section-heading">
          <div>
            <div className="eyebrow">MOCK AUTHENTICATION</div>
            <h2>Đăng nhập hệ thống</h2>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Tài khoản
            <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="admin hoặc client" required />
          </label>
          <label>
            Mật khẩu
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="123456" required />
          </label>
          {error && <p className="form-message error" role="alert">{error}</p>}
          <button className="button button-dark button-full" type="submit">Đăng nhập</button>
        </form>
        <p style={{ marginTop: 16, fontSize: 13 }}>
          Tài khoản thử nghiệm: <strong>admin / 123456</strong> hoặc <strong>client / 123456</strong>.
        </p>
      </section>
    </main>
  );
}
