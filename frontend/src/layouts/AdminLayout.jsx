import { NavLink, Outlet } from "react-router-dom";

const navigation = [
  { to: "/admin", label: "Tổng quan", icon: "▦", end: true },
  { to: "/admin/tours", label: "Quản lý tour", icon: "◇" },
  { to: "/admin/categories", label: "Danh mục", icon: "▤" },
  { to: "/admin/destinations", label: "Điểm đến", icon: "⌖" },
  { to: "/admin/bookings", label: "Đặt tour", icon: "▣" },
  { to: "/admin/customers", label: "Khách hàng", icon: "♙" },
  { to: "/admin/reviews", label: "Đánh giá", icon: "★" },
];

export default function AdminLayout() {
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

        <NavLink className="admin-back-link" to="/home">
          <span aria-hidden="true">↗</span> Về trang khách hàng
        </NavLink>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <span className="admin-breadcrumb">TravelTour <span>/</span> Quản trị</span>
          <span className="admin-user"><span className="admin-user-dot" /> Quản trị viên</span>
        </header>
        <main className="admin-main"><Outlet /></main>
      </div>
    </div>
  );
}
