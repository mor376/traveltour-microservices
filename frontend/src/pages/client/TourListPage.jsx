import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TourCard from "../../components/TourCard.jsx";
import { isDateWithinTour } from "../../date.js";
import { bookingService } from "../../services/bookingService.js";
import { tourService } from "../../services/tourService.js";
const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0
});
const displayDate = date => new Intl.DateTimeFormat("vi-VN", {
  month: "short",
  day: "numeric",
  year: "numeric"
}).format(new Date(`${date}T00:00:00`));
export default function TourListPage() {
  const navigate = useNavigate();
  const [tours, setTours] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tourId, setTourId] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [participantCount, setParticipantCount] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    tourService.getAll().then(tourData => {
      setTours(tourData);
      if (tourData.length > 0) setTourId(String(tourData[0].id));
    }).catch(cause => setError(cause instanceof Error ? cause.message : "Không thể tải danh sách tour.")).finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    const email = customerEmail.trim();
    if (!email) {
      setBookings([]);
      return;
    }
    let active = true;
    const timeout = window.setTimeout(() => {
      bookingService.getByEmail(email).then(items => {
        if (active) setBookings(items);
      }).catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : "Không thể tải danh sách đặt tour.");
      });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [customerEmail]);
  const selectedTour = tours.find(tour => String(tour.id) === tourId);
  async function submitBooking(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!selectedTour) {
      setError("Vui lòng chọn một tour.");
      return;
    }
    if (!isDateWithinTour(travelDate, selectedTour.startDate, selectedTour.endDate)) {
      setError("Vui lòng chọn ngày đi nằm trong lịch trình của tour.");
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingService.create({
        tourId: selectedTour.id,
        customerName,
        customerEmail,
        customerPhone,
        participantCount,
        travelDate
      });
      setBookings(current => [booking, ...current]);
      setNotice(`Đặt tour thành công! Mã đặt tour #${booking.id} đang ở trạng thái ${booking.status.toLowerCase()}.`);
      setCustomerName("");
      setCustomerPhone("");
      setParticipantCount(1);
      navigate("/order-success", {
        state: {
          booking
        }
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Booking could not be completed.");
    } finally {
      setSubmitting(false);
    }
  }
  return <div className="page-wrap"><section className="section-block" id="tours"><div className="section-heading"><div><div className="eyebrow">TOUR NỔI BẬT</div><h2>Những hành trình đáng trải nghiệm</h2></div><p>Chọn điểm đến phù hợp và đặt chỗ ngay.</p></div>{loading ? <div className="empty-state">Đang tải danh sách tour...</div> : tours.length === 0 ? <div className="empty-state">Hiện chưa có tour nào trong hệ thống.</div> : <div className="tour-grid">{tours.map((tour, index) => <TourCard tour={tour} index={index} onBook={selected => {
          setTourId(String(selected.id));
          setTravelDate(selected.startDate ?? "");
          document.getElementById("booking")?.scrollIntoView({
            behavior: "smooth"
          });
        }} key={tour.id} />)}</div>}</section><section className="booking-section" id="booking"><div className="booking-intro"><div className="eyebrow">THÔNG TIN ĐẶT TOUR</div><h2>Một chuyến đi.<br /><em>Hàng nghìn kỷ niệm.</em></h2><p>Email cần có hồ sơ khách hàng trước khi đặt. Ghế được giữ sau khi xác minh khách và tour.</p><div className="booking-aside"><span>✳</span> Questions? Your trip starts with a hello.</div></div><form className="booking-form panel" onSubmit={submitBooking}><div className="form-topline"><span>ĐẶT TOUR</span><span>01 — 04</span></div><label>Chọn tour<select value={tourId} onChange={event => {
            const nextTour = tours.find(tour => String(tour.id) === event.target.value);
            setTourId(event.target.value);
            if (nextTour) setTravelDate(nextTour.startDate ?? "");
          }} required>{tours.map(tour => <option value={tour.id} key={tour.id}>{tour.name} — {tour.destination}</option>)}</select></label><div className="form-row"><label>Ngày khởi hành<input type="date" value={travelDate} min={selectedTour?.startDate ?? undefined} max={selectedTour?.endDate ?? undefined} onChange={event => setTravelDate(event.target.value)} required /></label><label>Số khách<input type="number" min="1" max={selectedTour?.availableSeats ?? 1} value={participantCount} onChange={event => setParticipantCount(Number(event.target.value))} required /></label></div><div className="form-row"><label>Họ và tên<input type="text" autoComplete="name" maxLength={150} value={customerName} onChange={event => setCustomerName(event.target.value)} placeholder="e.g. Alex Nguyen" required /></label><label>Số điện thoại<input type="tel" autoComplete="tel" maxLength={30} value={customerPhone} onChange={event => setCustomerPhone(event.target.value)} placeholder="+84 ..." required /></label></div><label>Địa chỉ email<input type="email" autoComplete="email" maxLength={254} value={customerEmail} onChange={event => setCustomerEmail(event.target.value)} placeholder="you@example.com" required /></label>{selectedTour && <div className="price-summary"><span>Tổng dự kiến</span><strong>{money.format(selectedTour.price * participantCount)}</strong></div>}{error && <p className="form-message error" role="alert">{error}</p>}{notice && <p className="form-message success" role="status">{notice}</p>}<button className="button button-coral button-full" disabled={submitting || tours.length === 0}>{submitting ? "Đang giữ ghế..." : "Đặt tour"} <span aria-hidden="true">↗</span></button><p className="form-footnote">No payment collected here. The team will follow up to confirm your trip.</p></form></section><section className="section-block my-bookings"><div className="section-heading"><div><div className="eyebrow">YOUR NEXT CHAPTER</div><h2>Your bookings</h2></div><p>Enter the email used at checkout to find your trips.</p></div>{customerEmail.trim() && bookings.length > 0 ? <div className="booking-list">{bookings.map(booking => {
          const tour = tours.find(item => item.id === booking.tourId);
          return <article className="booking-row" key={booking.id}><div className="booking-row-icon">↗</div><div><strong>{tour?.name ?? `Tour #${booking.tourId}`}</strong><span>{displayDate(booking.travelDate)} · {booking.participantCount} traveler{booking.participantCount === 1 ? "" : "s"}</span></div><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span><strong className="booking-price">{money.format(booking.totalPrice)}</strong></article>;
        })}</div> : <div className="empty-state slim">Your matching bookings will appear here after you book.</div>}</section></div>;
}
