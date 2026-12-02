import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import AdminPage from "./pages/AdminPage";
import ClientPage from "./pages/ClientPage";

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/client" aria-label="TravelTour home">
          <span className="brand-mark">T</span>
          <span>travel<span className="brand-light">tour</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link className={!isAdmin ? "active" : ""} to="/client">Discover</Link>
          <Link className={isAdmin ? "active" : ""} to="/admin">Admin</Link>
        </nav>
        <div className="topbar-note"><span className="online-dot" /> Travel starts here</div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/client" replace />} />
          <Route path="/client" element={<ClientPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/client" replace />} />
        </Routes>
      </main>
      <footer className="footer">
        <span>TRAVELTOUR</span>
        <span>Make room for somewhere new.</span>
      </footer>
    </div>
  );
}
