import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout.jsx";
import ClientLayout from "../layouts/ClientLayout.jsx";
import DashboardPage from "../pages/admin/DashboardPage.jsx";
import CustomersPage from "../pages/admin/CustomersPage.jsx";
import ReviewsPage from "../pages/admin/ReviewsPage.jsx";
import BookingSuccessPage from "../pages/client/BookingSuccessPage.jsx";
import HomePage from "../pages/client/HomePage.jsx";
import MyBookingsPage from "../pages/client/MyBookingsPage.jsx";
import TourDetailPage from "../pages/client/TourDetailPage.jsx";
import TourListPage from "../pages/client/TourListPage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route element={<ClientLayout />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/tours" element={<TourListPage />} />
        <Route path="/tours/:id" element={<TourDetailPage />} />
        <Route path="/order-success" element={<BookingSuccessPage />} />
        <Route path="/bookings" element={<MyBookingsPage />} />
        <Route path="/client" element={<Navigate to="/home" replace />} />
      </Route>
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/admin/tours" element={<DashboardPage />} />
        <Route path="/admin/categories" element={<DashboardPage />} />
        <Route path="/admin/destinations" element={<DashboardPage />} />
        <Route path="/admin/bookings" element={<DashboardPage />} />
        <Route path="/admin/customers" element={<CustomersPage />} />
        <Route path="/admin/reviews" element={<ReviewsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
