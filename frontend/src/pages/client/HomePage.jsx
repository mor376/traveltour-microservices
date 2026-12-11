import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TourCard from "../../components/TourCard.jsx";
import { tourService } from "../../services/tourService.js";
const destinationImages = [{
  name: "Đà Nẵng",
  image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=700&q=80"
}, {
  name: "Đà Lạt",
  image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=700&q=80"
}, {
  name: "Nha Trang",
  image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=700&q=80"
}, {
  name: "Phú Quốc",
  image: "https://images.unsplash.com/photo-1574227942278-d3cbe9e5c7d5?auto=format&fit=crop&w=700&q=80"
}, {
  name: "Hạ Long",
  image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=700&q=80"
}];
export default function HomePage() {
  const navigate = useNavigate();
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState("");
  const [duration, setDuration] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    tourService.getAll().then(setTours).catch(cause => setError(cause instanceof Error ? cause.message : "Không thể tải danh sách tour.")).finally(() => setLoading(false));
  }, []);
  return <main className="travivu-home"><section className="travivu-hero"><div className="travivu-hero-overlay" /><div className="travivu-hero-content"><p className="travivu-kicker">KHỞI ĐẦU HÀNH TRÌNH CỦA BẠN</p><h1>Khám phá những<br />điểm đến tuyệt đẹp</h1><p>Đặt tour du lịch, trải nghiệm địa phương và tạo nên những kỷ niệm khó quên.</p><form className="travivu-search" onSubmit={event => {
          event.preventDefault();
          navigate("/tours");
        }}><label><span>📍 Địa điểm</span><select value={destination} onChange={event => setDestination(event.target.value)}><option value="">Bạn muốn đi đâu?</option>{destinationImages.map(item => <option key={item.name}>{item.name}</option>)}</select></label><label><span>◷ Thời gian</span><select value={duration} onChange={event => setDuration(event.target.value)}><option value="">Tất cả thời lượng</option><option value="short">1–3 ngày</option><option value="week">4–7 ngày</option><option value="long">Trên 7 ngày</option></select></label><button type="submit" className="travivu-search-button">Tìm kiếm</button></form></div></section><section className="travivu-section"><div className="travivu-section-heading"><div><span>ĐIỂM ĐẾN NỔI BẬT</span><h2>Những địa điểm được yêu thích</h2></div><Link to="/tours">Xem tất cả tour →</Link></div><div className="travivu-destination-grid">{destinationImages.map(item => <Link className="travivu-destination" to="/tours" style={{
          backgroundImage: `url(${item.image})`
        }} key={item.name}><span>{item.name}</span></Link>)}</div></section><section className="travivu-section travivu-featured"><div className="travivu-section-heading"><div><span>TOUR ĐƯỢC CHỌN NHIỀU</span><h2>Tour du lịch phổ biến</h2></div></div>{loading ? <div className="empty-state">Đang tải tour...</div> : error ? <div className="form-message error" role="alert">{error}</div> : tours.length === 0 ? <div className="empty-state">Chưa có tour trong hệ thống.</div> : <div className="travivu-tour-grid">{tours.slice(0, 8).map((tour, index) => <TourCard tour={tour} index={index} onBook={selected => navigate("/tours")} key={tour.id} />)}</div>}</section></main>;
}
