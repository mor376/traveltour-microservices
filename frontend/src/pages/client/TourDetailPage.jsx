import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { tourService } from "../../services/tourService.js";
export default function TourDetailPage() {
  const {
    id
  } = useParams();
  const [tour, setTour] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
      setError("Tour không hợp lệ.");
      return;
    }
    tourService.getById(Number(id)).then(setTour).catch(cause => setError(cause instanceof Error ? cause.message : "Không thể tải chi tiết tour."));
  }, [id]);
  if (error) return <div className="page-wrap"><div className="empty-state" role="alert">{error}</div></div>;
  if (!tour) return <div className="page-wrap"><div className="empty-state">Loading tour...</div></div>;
  return <div className="travivu-detail-page"><div className="travivu-detail-breadcrumb"><Link to="/tours">Tour</Link><span>/</span><strong>{tour.name}</strong></div><div className="travivu-detail-gallery"><div className="travivu-detail-main-image" style={{
        backgroundImage: "url(https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85)"
      }} /><div className="travivu-detail-side-images"><div style={{
          backgroundImage: "url(https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=700&q=80)"
        }} /><div style={{
          backgroundImage: "url(https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=700&q=80)"
        }} /></div></div><div className="travivu-detail-layout"><div className="travivu-detail-main"><span className="travivu-detail-label">TOUR ĐƯỢC YÊU THÍCH</span><h1>{tour.name}</h1><p className="travivu-detail-description">{tour.description || "Hành trình được thiết kế cho du khách muốn khám phá địa phương, thưởng thức văn hóa và lưu lại những khoảnh khắc đáng nhớ."}</p><div className="travivu-detail-facts"><div><span>◷</span><strong>{tour.durationDays} ngày</strong><small>Thời lượng</small></div><div><span>⌖</span><strong>{tour.destination}</strong><small>Điểm đến</small></div><div><span>♙</span><strong>Hướng dẫn viên</strong><small>Chuyên nghiệp</small></div><div><span>◉</span><strong>{tour.availableSeats} ghế</strong><small>Còn trống</small></div></div><section className="travivu-detail-section"><h2>Tổng quan hành trình</h2><p>Khởi hành từ điểm gặp tại {tour.destination}, chuyến đi mang đến trải nghiệm văn hóa địa phương, tham quan các điểm nổi bật và thời gian nghỉ ngơi hợp lý.</p></section><section className="travivu-detail-section"><h2>Dịch vụ có trong tour</h2><div className="travivu-included-grid"><span>✓ Xe đưa đón</span><span>✓ Khách sạn/lưu trú</span><span>✓ Vé tham quan</span><span>✓ Bảo hiểm hành trình</span></div></section></div><aside className="travivu-detail-booking"><span>Từ</span><strong>{new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0
          }).format(tour.price)}</strong><small>/ người</small><div className="travivu-detail-booking-info"><span>Ngày bắt đầu</span><strong>{tour.startDate ?? "—"}</strong><span>Ngày kết thúc</span><strong>{tour.endDate ?? "—"}</strong><span>Ghế còn lại</span><strong>{tour.availableSeats}</strong></div><Link className="travivu-detail-cta" to="/tours">Đặt tour ngay</Link></aside></div></div>;
}
