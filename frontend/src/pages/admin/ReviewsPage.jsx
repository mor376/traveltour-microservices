import { useEffect, useState } from "react";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";

function displayDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [tourById, setTourById] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tourError, setTourError] = useState("");

  useEffect(() => {
    const reviewsRequest = reviewService.getAll()
      .then(setReviews)
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Không thể tải đánh giá."));
    const toursRequest = tourService.getAll()
      .then((tours) => setTourById(new Map(tours.map((tour) => [Number(tour.id), tour]))))
      .catch((cause) => setTourError(cause instanceof Error ? cause.message : "Không thể tải tên tour."));

    Promise.all([reviewsRequest, toursRequest])
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <div className="admin-eyebrow">REVIEW SERVICE</div>
          <h1>Đánh giá</h1>
          <p>Nội dung đánh giá được tải trực tiếp từ Review Service.</p>
        </div>
      </div>

      {error && <div className="admin-toast is-error" role="alert">{error}</div>}
      {tourError && <div className="admin-toast" role="status">Không tải được tên tour: {tourError}</div>}

      <section className="admin-table-card">
        <div className="admin-card-heading">
          <div><h2>Đánh giá gần đây</h2><p>{reviews.length} đánh giá</p></div>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-data-table">
            <thead>
              <tr><th>TOUR</th><th>KHÁCH</th><th>ĐIỂM</th><th>TIÊU ĐỀ / NỘI DUNG</th><th>NGÀY TẠO</th></tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td>{tourById.get(Number(review.tourId))?.name ?? `Tour #${review.tourId}`}</td>
                  <td className="admin-id">#{review.customerId}</td>
                  <td aria-label={`${review.rating} trên 5 sao`}>{"★".repeat(review.rating)} {review.rating}/5</td>
                  <td>
                    <strong className="admin-primary-cell">{review.title || "Đánh giá của khách"}</strong>
                    <small>{review.comment}</small>
                  </td>
                  <td>{displayDate(review.createdAt)}</td>
                </tr>
              ))}
              {loading && <tr><td className="admin-empty-row" colSpan={5}>Đang tải đánh giá...</td></tr>}
              {!loading && !error && reviews.length === 0 && (
                <tr><td className="admin-empty-row" colSpan={5}>Chưa có đánh giá trong hệ thống.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
