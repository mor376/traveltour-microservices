import { Fragment as _Fragment } from "react/jsx-runtime";
import { Link, useLocation } from "react-router-dom";
export default function Header({
  variant = "client"
}) {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const isAdminVariant = variant === "admin";
  return <header className="travivu-header"><Link className="travivu-brand" to="/home" aria-label="TravelTour home"><span className="travivu-brand-icon">➤</span><span>TravelTour</span></Link><nav className="travivu-nav" aria-label="Main navigation">{isAdminVariant ? <_Fragment><Link className={isAdmin ? "active" : ""} to="/admin">Bảng điều khiển</Link><Link className={location.pathname === "/admin/tours" ? "active" : ""} to="/admin/tours">Quản lý tour</Link><Link className={location.pathname === "/admin/bookings" ? "active" : ""} to="/admin/bookings">Quản lý đặt tour</Link><Link to="/tours">Xem trang khách</Link></_Fragment> : <_Fragment><Link className={location.pathname === "/home" ? "active" : ""} to="/home">Trang chủ</Link><Link className={location.pathname.startsWith("/tours") ? "active" : ""} to="/tours">Tour</Link><Link className={location.pathname === "/bookings" ? "active" : ""} to="/bookings">Đặt chỗ của tôi</Link><Link className="travivu-admin-link" to="/admin">Quản trị</Link></_Fragment>}</nav></header>;
}
