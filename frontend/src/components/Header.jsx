import { Link, useLocation } from "react-router-dom";
import { getCurrentUser, logoutMock } from "../services/authService.js";

export default function Header({ variant = "client" }) {
  const location = useLocation();
  const currentUser = getCurrentUser();
  const isAdmin = location.pathname.startsWith("/admin");
  const isAdminVariant = variant === "admin";

  if (isAdminVariant) {
    return (
      <header className="travivu-header">
        <Link className="travivu-brand" to="/home" aria-label="TravelTour home">
          <span className="travivu-brand-icon">◌</span>
          <span>TravelTour</span>
        </Link>
        <nav className="travivu-nav" aria-label="Điều hướng quản trị">
          <Link className={isAdmin ? "active" : ""} to="/admin">Bảng điều khiển</Link>
          <Link className={location.pathname === "/admin/tours" ? "active" : ""} to="/admin/tours">Quản lý tour</Link>
          <Link className={location.pathname === "/admin/bookings" ? "active" : ""} to="/admin/bookings">Đơn đặt tour</Link>
          <Link to="/home">Xem trang khách</Link>
        </nav>
      </header>
    );
  }

  const navItems = [
    { to: "/home", label: "Trang chủ", active: location.pathname === "/home" },
    { to: "/home#about", label: "Về chúng tôi", active: false },
    { to: "/tours", label: "Khám phá", active: location.pathname.startsWith("/tours") },
    { to: "/home#destinations", label: "Premium", active: false },
    { to: "/home#reviews", label: "Blog", active: false },
    { to: "/home#contact", label: "Liên hệ", active: false }
  ];

  return (
    <header className="deep-header">
      <Link className="deep-brand" to="/home" aria-label="TravelTour home">
        <span className="deep-brand-mark" aria-hidden="true">◌</span>
        <span><strong>TravelTour</strong><small>MICROSERVICES</small></span>
      </Link>
      <nav className="deep-nav" aria-label="Điều hướng trang khách">
        {navItems.map((item) => (
          <Link className={item.active ? "active" : ""} to={item.to} key={item.label}>{item.label}</Link>
        ))}
      </nav>
      <div className="deep-header-actions">
        {currentUser ? (
          <button type="button" className="deep-header-icon" onClick={() => logoutMock()} aria-label={`Đăng xuất ${currentUser.fullName}`}>
            ↪
          </button>
        ) : (
          <Link className="deep-header-icon" to="/login" aria-label="Đăng nhập">◉</Link>
        )}
        <Link className="deep-header-icon" to="/tours" aria-label="Tìm kiếm tour">⌕</Link>
        <span className="deep-language" aria-label="Ngôn ngữ Tiếng Việt">VI</span>
        <Link className="deep-header-icon" to="/home#reviews" aria-label="Đánh giá khách hàng">♢</Link>
        <Link className="deep-book-now" to="/tours">Đặt tour ngay</Link>
      </div>
    </header>
  );
}
