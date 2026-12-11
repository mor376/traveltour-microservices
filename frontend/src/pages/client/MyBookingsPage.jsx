import { useEffect, useState } from "react";
import { bookingService } from "../../services/bookingService.js";
import { tourService } from "../../services/tourService.js";
const money = new Intl.NumberFormat("vi-VN", {
  currency: "VND",
  maximumFractionDigits: 0,
  style: "currency"
});
const displayDate = date => new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "short",
  year: "numeric"
}).format(new Date(`${date}T00:00:00`));
export default function MyBookingsPage() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState([]);
  const [tours, setTours] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    tourService.getAll().then(setTours).catch(cause => setError(cause instanceof Error ? cause.message : "Không thể tải danh sách tour."));
  }, []);
  async function searchBookings(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      setBookings(await bookingService.getByEmail(email.trim()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tìm đặt tour.");
    } finally {
      setLoading(false);
    }
  }
  return <div className="page-wrap"><section className="section-block my-bookings"><div className="section-heading"><div><div className="eyebrow">CHUYẾN ĐI CỦA BẠN</div><h2>Đặt tour của tôi</h2></div><p>Nhập email đã dùng khi đặt tour.</p></div><form className="panel admin-form" onSubmit={searchBookings}><label>Địa chỉ email<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required /></label><button className="button button-dark button-full" disabled={loading}>{loading ? "Đang tìm..." : "Tìm đặt tour"}</button></form>{error && <p className="form-message error" role="alert">{error}</p>}{email.trim() && bookings.length === 0 && !loading && !error && <div className="empty-state slim">Không có đặt tour nào trùng email này.</div>}{bookings.length > 0 && <div className="booking-list">{bookings.map(booking => {
          const tour = tours.find(item => item.id === booking.tourId);
          return <article className="booking-row" key={booking.id}><div className="booking-row-icon">↗</div><div><strong>{tour?.name ?? `Tour #${booking.tourId}`}</strong><span>{displayDate(booking.travelDate)} · {booking.participantCount} khách</span></div><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span><strong className="booking-price">{money.format(booking.totalPrice)}</strong></article>;
        })}</div>}</section></div>;
}
