import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { bookingService } from "../../services/bookingService.js";
import { customerService } from "../../services/customerService.js";
import { tourService } from "../../services/tourService.js";

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

export default function BookingPage() {
  const { tourId } = useParams();
  const navigate = useNavigate();
  const [tour, setTour] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [participantCount, setParticipantCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!Number.isSafeInteger(Number(tourId)) || Number(tourId) <= 0) {
      setError("Tour không hợp lệ.");
      setLoading(false);
      return undefined;
    }
    let active = true;
    tourService.getById(Number(tourId))
      .then((row) => {
        if (!active) return;
        setTour(row);
        setTravelDate(row.startDate ?? "");
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Không thể tải tour."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [tourId]);

  const total = useMemo(() => (Number(tour?.price) || 0) * participantCount, [tour, participantCount]);
  const canBook = tour?.status === "ACTIVE" && tour.availableSeats > 0;

  async function submitBooking(event) {
    event.preventDefault();
    setError("");
    if (!tour || !canBook) {
      setError("Tour hiện không nhận đặt chỗ.");
      return;
    }
    if (travelDate < tour.startDate || travelDate > tour.endDate) {
      setError("Ngày khởi hành phải nằm trong thời gian diễn ra tour.");
      return;
    }
    if (participantCount < 1 || participantCount > tour.availableSeats) {
      setError("Số khách vượt quá số ghế còn lại.");
      return;
    }

    setSubmitting(true);
    try {
      try {
        await customerService.getByEmail(customerEmail.trim());
      } catch (cause) {
        if (cause?.status !== 404) throw cause;
        await customerService.create({
          fullName: customerName.trim(),
          email: customerEmail.trim(),
          phone: customerPhone.trim(),
        });
      }

      const booking = await bookingService.create({
        tourId: tour.id,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        participantCount,
        travelDate,
      });
      navigate("/order-success", { state: { booking } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tạo đặt tour.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="page-wrap"><div className="empty-state">Đang tải thông tin đặt tour...</div></div>;
  if (error && !tour) return <div className="page-wrap"><div className="empty-state" role="alert">{error}</div></div>;

  return (
    <div className="booking-page">
      <div className="booking-page-heading">
        <Link to={`/tours/${tour.id}`}>← Quay lại chi tiết tour</Link>
        <div className="eyebrow">HOÀN TẤT ĐẶT TOUR</div>
        <h1>Thông tin hành khách</h1>
        <p>Điền thông tin liên hệ và chọn ngày khởi hành phù hợp.</p>
      </div>
      <section className="booking-checkout">
        <form className="booking-form panel" onSubmit={submitBooking}>
          <div className="form-topline"><span>THÔNG TIN ĐẶT CHỖ</span><span>01 — 02</span></div>
          <label>Họ và tên
            <input autoComplete="name" maxLength={150} value={customerName} onChange={(event) => setCustomerName(event.target.value)} required />
          </label>
          <label>Email
            <input type="email" autoComplete="email" maxLength={254} value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} required />
          </label>
          <label>Số điện thoại
            <input type="tel" autoComplete="tel" maxLength={30} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} required />
          </label>
          <div className="form-row">
            <label>Ngày khởi hành
              <input type="date" min={tour.startDate ?? undefined} max={tour.endDate ?? undefined} value={travelDate} onChange={(event) => setTravelDate(event.target.value)} required />
            </label>
            <label>Số khách
              <input type="number" min="1" max={tour.availableSeats} value={participantCount} onChange={(event) => setParticipantCount(Number(event.target.value))} required />
            </label>
          </div>
          {error && <p className="form-message error" role="alert">{error}</p>}
          <button className="button button-coral button-full" type="submit" disabled={submitting || !canBook}>
            {submitting ? "Đang xác nhận..." : canBook ? "Xác nhận đặt tour" : "Tour không khả dụng"}
          </button>
          <p className="form-footnote">Tổng tiền sẽ được xác nhận bởi hệ thống khi tạo booking.</p>
        </form>

        <aside className="booking-summary panel">
          <div className="eyebrow">CHI TIẾT ĐƠN ĐẶT</div>
          <h2>{tour.name}</h2>
          <p>{tour.destination} · {tour.durationDays} ngày</p>
          <div><span>Ngày đi</span><strong>{travelDate || "Chưa chọn"}</strong></div>
          <div><span>Số khách</span><strong>{participantCount}</strong></div>
          <div className="booking-summary-total"><span>Tổng dự kiến</span><strong>{money.format(total)}</strong></div>
          <small>Giá cuối cùng lấy từ Tour Service khi xác nhận đặt chỗ.</small>
        </aside>
      </section>
    </div>
  );
}
