import { Link } from "react-router-dom";

const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const images = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80",
];

function displayDate(value) {
  if (!value) return "Ngày chưa cập nhật";
  return new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${value}T00:00:00`));
}

export default function TourCard({ tour, index = 0, onBook, rating, bookingCount }) {
  const canBook = tour.status === "ACTIVE" && tour.availableSeats > 0;
  const image = images[index % images.length];

  return (
    <article className="travivu-tour-card">
      <div className="travivu-tour-image" style={{ backgroundImage: `url(${image})` }}>
        <span className="travivu-tour-badge">{tour.status === "ACTIVE" ? "Đang mở" : "Tạm ngưng"}</span>
        <span className="travivu-tour-days">{tour.durationDays} ngày</span>
      </div>
      <div className="travivu-tour-content">
        <div className="travivu-tour-rating" aria-label={rating ? `${rating.toFixed(1)} trên 5 sao` : "Chưa có đánh giá"}>
          ★ <strong>{rating ? rating.toFixed(1) : "Mới"}</strong>
          <span>{bookingCount ? `${bookingCount} khách đã đặt` : "Chưa có lượt đặt"}</span>
        </div>
        <p className="travivu-tour-meta">{tour.destination} · Khởi hành {displayDate(tour.startDate)}</p>
        <h3>{tour.name}</h3>
        <div className="travivu-tour-footer">
          <strong>{money.format(tour.price)} <small>/ người</small></strong>
          <button type="button" className="travivu-book-button" onClick={() => onBook(tour)} disabled={!canBook}>
            {canBook ? "Đặt ngay" : "Hết chỗ"}
          </button>
        </div>
        <Link className="travivu-detail-link" to={`/tours/${tour.id}`}>Xem chi tiết</Link>
      </div>
    </article>
  );
}
