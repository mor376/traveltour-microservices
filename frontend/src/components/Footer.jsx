import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="deep-footer" id="contact">
      <div className="deep-footer-brand">
        <span className="deep-brand-mark" aria-hidden="true">◌</span>
        <div><strong>TravelTour</strong><small>MICROSERVICES</small></div>
      </div>
      <p>Hành trình đáng nhớ bắt đầu từ một lựa chọn đúng.</p>
      <nav aria-label="Liên kết chân trang">
        <Link to="/tours">Khám phá tour</Link>
        <Link to="/home#destinations">Điểm đến</Link>
        <Link to="/home#reviews">Đánh giá</Link>
        <Link to="/admin">Quản trị</Link>
      </nav>
      <small>© {new Date().getFullYear()} TravelTour Microservices.</small>
    </footer>
  );
}
