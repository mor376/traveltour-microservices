import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";
import { getApprovedReviews } from "./homePage.js";

const fallbackImages = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=700&q=80",
];

function groupItinerary(value) {
  if (!value?.trim()) return [];
  const days = [];
  for (const line of value.split(/\r?\n/)) {
    const match = line.match(/^\s*(Ngày\s+\d+\s*:?)\s*(.*)$/i);
    if (match) {
      days.push({ heading: `${match[1]} ${match[2]}`.trim(), activities: [] });
    } else if (line.trim()) {
      if (days.length === 0) days.push({ heading: "", activities: [] });
      days[days.length - 1].activities.push(line.replace(/^\s*[-•]\s*/, "").trim());
    }
  }
  return days;
}

function displayDate(value) {
  if (!value) return "Chưa cập nhật";
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })
    .format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

export default function TourDetailPage() {
  const { id } = useParams();
  const [tour, setTour] = useState(null);
  const [images, setImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [imagesError, setImagesError] = useState("");
  const [reviewsError, setReviewsError] = useState("");

  useEffect(() => {
    if (!id || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
      setError("Tour không hợp lệ.");
      return undefined;
    }
    let active = true;
    tourService.getById(Number(id))
      .then((row) => { if (active) setTour(row); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Không thể tải chi tiết tour."); });
    tourService.getImages(Number(id))
      .then((rows) => { if (active) setImages(rows); })
      .catch((cause) => { if (active) setImagesError(cause instanceof Error ? cause.message : "Không thể tải hình ảnh tour."); });
    reviewService.getAll({ tourId: Number(id) })
      .then((rows) => { if (active) setReviews(getApprovedReviews(rows)); })
      .catch((cause) => { if (active) setReviewsError(cause instanceof Error ? cause.message : "Không thể tải đánh giá."); });
    return () => { active = false; };
  }, [id]);

  if (error) return <div className="page-wrap"><div className="empty-state" role="alert">{error}</div></div>;
  if (!tour) return <div className="page-wrap"><div className="empty-state">Đang tải chi tiết tour...</div></div>;

  const gallery = images.length > 0
    ? [...images].sort((a, b) => Number(Boolean(b.isThumbnail)) - Number(Boolean(a.isThumbnail)))
    : fallbackImages.map((imageUrl, index) => ({ id: `fallback-${index}`, imageUrl }));
  const itineraryDays = groupItinerary(tour.itinerary);
  const canBook = tour.status === "ACTIVE" && tour.availableSeats > 0;
  const price = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

  return (
    <div className="travivu-detail-page">
      <div className="travivu-detail-breadcrumb"><Link to="/tours">Tour</Link><span>/</span><strong>{tour.name}</strong></div>
      <div className="travivu-detail-gallery">
        <img className="travivu-detail-main-image" src={gallery[0].imageUrl} alt={tour.name} />
        <div className="travivu-detail-side-images">
          {gallery.slice(1, 3).map((image) => <img src={image.imageUrl} alt={`${tour.name} - hình ảnh`} key={image.id} />)}
        </div>
      </div>
      {imagesError && <p className="form-message error" role="status">{imagesError}</p>}

      <div className="travivu-detail-layout">
        <div className="travivu-detail-main">
          <span className="travivu-detail-label">{tour.status === "ACTIVE" ? "ĐANG MỞ ĐẶT CHỖ" : "TẠM NGƯNG ĐẶT CHỖ"}</span>
          <h1>{tour.name}</h1>
          <p className="travivu-detail-description">{tour.description || "Thông tin chi tiết của tour đang được cập nhật."}</p>
          <div className="travivu-detail-facts">
            <div><span>◷</span><strong>{tour.durationDays} ngày</strong><small>Thời lượng</small></div>
            <div><span>⌖</span><strong>{tour.destination}</strong><small>Điểm đến</small></div>
            <div><span>▣</span><strong>{displayDate(tour.startDate)}</strong><small>Khởi hành</small></div>
            <div><span>♙</span><strong>{tour.availableSeats} ghế</strong><small>Còn trống</small></div>
          </div>

          <section className="travivu-detail-section">
            <h2>Mô tả hành trình</h2>
            <p>{tour.description || "Chưa có mô tả cho hành trình này."}</p>
            <p className="travivu-detail-date">Thời gian: {displayDate(tour.startDate)} – {displayDate(tour.endDate)}</p>
          </section>

          <section className="travivu-detail-section">
            <h2>Lịch trình theo ngày</h2>
            {itineraryDays.length > 0 ? (
              <div className="tour-itinerary">
                {itineraryDays.map((day, index) => (
                  <article className="tour-itinerary-day" key={`${day.heading}-${index}`}>
                    <h3>{day.heading || `Lịch trình ${index + 1}`}</h3>
                    <ul>{day.activities.map((activity, activityIndex) => <li key={`${activity}-${activityIndex}`}>{activity}</li>)}</ul>
                  </article>
                ))}
              </div>
            ) : <p className="empty-state">Lịch trình chi tiết đang được cập nhật.</p>}
          </section>

          <section className="travivu-detail-section">
            <h2>Đánh giá của khách hàng</h2>
            {reviewsError && <p className="form-message error" role="status">{reviewsError}</p>}
            {reviews.length > 0 ? (
              <div className="detail-review-list">
                {reviews.map((review) => (
                  <article className="detail-review-card" key={review.id}>
                    <div className="travivu-review-stars" aria-label={`${review.rating} trên 5 sao`}>
                      {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                    </div>
                    <h3>{review.title || "Đánh giá của du khách"}</h3>
                    <p>{review.comment}</p>
                    <small>Khách hàng #{review.customerId}</small>
                  </article>
                ))}
              </div>
            ) : !reviewsError && <p className="empty-state">Tour này chưa có đánh giá.</p>}
          </section>
        </div>

        <aside className="travivu-detail-booking">
          <span>Giá từ</span>
          <strong>{price.format(tour.price)}</strong>
          <small>/ người</small>
          <div className="travivu-detail-booking-info">
            <span>Ngày bắt đầu</span><strong>{displayDate(tour.startDate)}</strong>
            <span>Ngày kết thúc</span><strong>{displayDate(tour.endDate)}</strong>
            <span>Ghế còn lại</span><strong>{tour.availableSeats}</strong>
          </div>
          {canBook
            ? <Link className="travivu-detail-cta" to={`/booking/${tour.id}`}>Đặt tour ngay</Link>
            : <button className="travivu-detail-cta" type="button" disabled>Tour hiện không nhận đặt chỗ</button>}
        </aside>
      </div>
    </div>
  );
}
