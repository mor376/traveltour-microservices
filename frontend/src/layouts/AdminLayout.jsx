import { NavLink, Outlet, useLocation } from "react-router-dom";
import { getCurrentUser, logoutMock } from "../services/authService.js";
import { useNavigate } from "react-router-dom";

const navigation = [
  { to: "/admin", label: "Tổng quan", icon: "▦", end: true },
  { to: "/admin/tours", label: "Quản lý tour", icon: "◇" },
  { to: "/admin/categories", label: "Danh mục", icon: "▤" },
  { to: "/admin/destinations", label: "Điểm đến", icon: "⌖" },
  { to: "/admin/bookings", label: "Đặt tour", icon: "▣" },
  { to: "/admin/tour-images", label: "Hình ảnh", icon: "▧" },
  { to: "/admin/customers", label: "Khách hàng", icon: "♙" },
  { to: "/admin/reviews", label: "Đánh giá", icon: "★" },
];

export default function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const activeSection = [...navigation]
    .filter((item) => item.to === "/admin" ? pathname === item.to : pathname.startsWith(item.to))
    .sort((left, right) => right.to.length - left.to.length)[0];
  const pageTitle = activeSection?.label === "Tổng quan"
    ? "Bảng điều khiển tổng quan"
    : activeSection?.label ?? "Quản trị";

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink className="admin-brand" to="/admin" aria-label="TravelTour Admin">
          <span className="admin-brand-mark">T</span>
          <span>TravelTour<small>ADMIN</small></span>
        </NavLink>

        <div className="admin-nav-caption">QUẢN LÝ</div>
        <nav className="admin-nav" aria-label="Điều hướng quản trị">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
            >
              <span className="admin-nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <span className="admin-sidebar-setting" title="Sẽ hoàn thiện ở giai đoạn sau">
            <span aria-hidden="true">⚙</span> Cài đặt
          </span>
          <NavLink className="admin-back-link" to="/home">
            <span aria-hidden="true">↗</span> Về trang khách hàng
          </NavLink>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <strong>{pageTitle}</strong>
            <span>TravelTour <span>/</span> Quản trị</span>
          </div>
          <div className="admin-topbar-tools">
            <div className="admin-global-search" role="search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Tìm kiếm, sẽ hoàn thiện sau"
                placeholder="Tìm kiếm..."
                readOnly
              />
            </div>
            <span className="admin-quick-stats" title="Sẽ hoàn thiện ở giai đoạn sau">
              <span aria-hidden="true">▥</span> Quick stats
            </span>
            <span className="admin-language-badge" aria-label="Ngôn ngữ: Tiếng Việt">文 VI <span aria-hidden="true">⌄</span></span>
            <span className="admin-tool-button" title="Thông báo (sẽ hoàn thiện sau)" aria-label="Thông báo">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
              </svg>
              <span className="admin-notification-dot" />
            </span>
            <span className="admin-tool-button" title="Cài đặt (sẽ hoàn thiện sau)" aria-label="Cài đặt">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
                <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" />
              </svg>
            </span>
          </div>
          <div className="admin-user">
            <span className="admin-user-avatar" aria-hidden="true">TT</span>
            <span><strong>{currentUser?.fullName ?? "Quản trị viên"}</strong><small>TravelTour</small></span>
            <button type="button" onClick={() => { logoutMock(); navigate("/login", { replace: true }); }}>Đăng xuất</button>
          </div>
        </header>
        <main className="admin-main"><Outlet /></main>
      </div>
    </div>
  );
}
