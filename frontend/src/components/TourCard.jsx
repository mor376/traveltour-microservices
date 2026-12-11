import { Link } from "react-router-dom";
const money = new Intl.NumberFormat("vi-VN", {
  currency: "VND",
  maximumFractionDigits: 0,
  style: "currency"
});
const displayDate = date => {
  if (!date) return "Ngày chưa cập nhật";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(`${date}T00:00:00`));
};
export default function TourCard({
  tour,
  index,
  onBook
}) {
  const imageIndex = index % 5;
  const images = ["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80"];
  return <article className="travivu-tour-card"><div className="travivu-tour-image" style={{
      backgroundImage: `url(${images[imageIndex]})`
    }}><span className="travivu-tour-badge">Tour nổi bật</span><span className="travivu-tour-days">{tour.durationDays} ngày</span></div><div className="travivu-tour-content"><div className="travivu-tour-rating">★ 4.8 <span>· Trải nghiệm nổi bật</span></div><h3>{tour.name}</h3><p className="travivu-tour-meta">{tour.destination} · Khởi hành {displayDate(tour.startDate)}</p><div className="travivu-tour-footer"><strong>{money.format(tour.price)} <small>/ người</small></strong><div><button className="travivu-book-button" type="button" onClick={() => onBook(tour)}>Đặt ngay</button></div></div><Link className="travivu-detail-link" to={`/tours/${tour.id}`}>Xem chi tiết</Link></div></article>;
}
