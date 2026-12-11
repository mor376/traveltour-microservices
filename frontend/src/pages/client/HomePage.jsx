import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { bookingService } from "../../services/bookingService.js";
import { customerService } from "../../services/customerService.js";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";
import {
  getApprovedReviews,
  getBookingCountByTour,
  getFeaturedTours,
  getRatingByTour,
  getTourImageMap
} from "./homePage.js";

const MONEY = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0
});

function displayDate(value) {
  if (!value) return "Ngày chưa cập nhật";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "Ngày chưa cập nhật"
    : new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function errorMessage(cause, fallback) {
  return cause instanceof Error ? cause.message : fallback;
}

function getDestinationImage(destination, tours, imageMap) {
  const relatedTour = tours.find((tour) => String(tour.destinationId) === String(destination.id))
    ?? tours.find((tour) => (tour.destination ?? "").toLocaleLowerCase("vi") === destination.name.toLocaleLowerCase("vi"));
  return relatedTour ? imageMap.get(String(relatedTour.id)) ?? "" : "";
}

export default function HomePage() {
  const navigate = useNavigate();
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [imageMap, setImageMap] = useState(() => new Map());
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHome() {
      const [tourResult, destinationResult, reviewResult, customerResult, bookingResult] = await Promise.allSettled([
        tourService.getAll(),
        tourService.getDestinations(),
        reviewService.getAll(),
        customerService.getAll(),
        bookingService.getAll()
      ]);
      const tourRows = tourResult.status === "fulfilled" ? tourResult.value : [];
      const destinationRows = destinationResult.status === "fulfilled" ? destinationResult.value : [];
      const reviewRows = reviewResult.status === "fulfilled" ? reviewResult.value : [];
      const customerRows = customerResult.status === "fulfilled" ? customerResult.value : [];
      const bookingRows = bookingResult.status === "fulfilled" ? bookingResult.value : [];
      const imageResults = await Promise.allSettled(tourRows.map((tour) => tourService.getImages(tour.id)));
      if (!active) return;
      setTours(tourRows);
      setDestinations(destinationRows);
      setReviews(getApprovedReviews(reviewRows));
      setCustomers(customerRows);
      setBookings(bookingRows);
      setImageMap(getTourImageMap(tourRows, imageResults));
      const failures = [
        tourResult,
        destinationResult,
        reviewResult,
        customerResult,
        bookingResult
      ].filter((result) => result.status === "rejected");
      if (failures.length) {
        setError(`Không tải được dữ liệu từ ${failures.length} service. Các phần còn lại vẫn được hiển thị.`);
      }
    }

    loadHome()
      .catch((cause) => { if (active) setError(errorMessage(cause, "Không thể tải dữ liệu trang chủ.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const destinationOptions = useMemo(() => {
    if (destinations.length) return destinations;
    return [...new Set(tours.map((tour) => tour.destination).filter(Boolean))]
      .map((name) => ({ id: name, name }));
  }, [destinations, tours]);

  const featuredTours = useMemo(() => getFeaturedTours(tours, bookings, 4), [tours, bookings]);
  const bookingCountByTour = useMemo(() => getBookingCountByTour(bookings), [bookings]);
  const ratingByTour = useMemo(() => getRatingByTour(reviews), [reviews]);
  const featuredDestinations = useMemo(() => {
    return [...destinationOptions]
      .sort((left, right) => {
        const leftCount = tours.filter((tour) =>
          String(tour.destinationId) === String(left.id)
          || (tour.destination ?? "").toLocaleLowerCase("vi") === left.name.toLocaleLowerCase("vi")
        ).length;
        const rightCount = tours.filter((tour) =>
          String(tour.destinationId) === String(right.id)
          || (tour.destination ?? "").toLocaleLowerCase("vi") === right.name.toLocaleLowerCase("vi")
        ).length;
        return rightCount - leftCount;
      })
      .slice(0, 4);
  }, [destinationOptions, tours]);

  const customerById = useMemo(
    () => new Map(customers.map((customer) => [String(customer.id), customer])),
    [customers]
  );

  function searchTours(event) {
    event.preventDefault();
    if (checkOut && checkIn && checkOut < checkIn) {
      setError("Ngày trả phòng phải bằng hoặc sau ngày nhận phòng.");
      return;
    }
    setError("");
    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (checkIn) params.set("startDate", checkIn);
    if (checkOut) params.set("endDate", checkOut);
    if (guests) params.set("guests", guests);
    navigate(`/tours${params.size ? `?${params.toString()}` : ""}`);
  }

  const heroTour = featuredTours[0];
  const heroImage = heroTour ? imageMap.get(String(heroTour.id)) : "";

  return (
    <div className="deep-home" id="home">
      <section className="deep-hero">
        {heroImage && <img src={heroImage} alt={heroTour?.name ?? "Điểm đến du lịch"} />}
        <div className="deep-hero-overlay" />
        <div className="deep-hero-content">
          <p className="deep-hero-kicker">BIỂN · ĐẢO · HOÀNG HÔN · TRẢI NGHIỆM ĐẮP PHƯƠNG</p>
          <h1>Đặt chuyến đi<br />bạn sẽ nhớ mãi.</h1>
          <p>Khám phá những hành trình độc bản, hòa mình vào thiên nhiên và lưu giữ khoảnh khắc đáng nhớ.</p>
          <Link className="deep-hero-link" to={heroTour ? `/tours/${heroTour.id}` : "/tours"} aria-label="Khám phá hành trình nổi bật">
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <form className="deep-search" onSubmit={searchTours} aria-label="Tìm kiếm tour nhanh">
        <label>
          <span className="deep-search-icon" aria-hidden="true">⌖</span>
          <span>
            <small>Nơi lưu trú</small>
            <select value={destination} onChange={(event) => setDestination(event.target.value)}>
              <option value="">Tất cả điểm đến</option>
              {destinationOptions.map((item) => <option value={item.name} key={item.id}>{item.name}</option>)}
            </select>
          </span>
        </label>
        <label>
          <span className="deep-search-icon" aria-hidden="true">▦</span>
          <span>
            <small>Ngày nhận phòng</small>
            <input type="date" value={checkIn} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setCheckIn(event.target.value)} />
          </span>
        </label>
        <label>
          <span className="deep-search-icon" aria-hidden="true">▦</span>
          <span>
            <small>Ngày trả phòng</small>
            <input type="date" value={checkOut} min={checkIn || new Date().toISOString().slice(0, 10)} onChange={(event) => setCheckOut(event.target.value)} />
          </span>
        </label>
        <label>
          <span className="deep-search-icon" aria-hidden="true">♙</span>
          <span>
            <small>Số khách</small>
            <select value={guests} onChange={(event) => setGuests(event.target.value)}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((value) => <option value={value} key={value}>{value} khách</option>)}
            </select>
          </span>
        </label>
        <button type="submit">Khám phá trải nghiệm</button>
      </form>

      {error && <div className="deep-home-error" role="alert">{error}</div>}

      <section className="deep-section deep-featured" id="explore">
        <div className="deep-section-heading">
          <div>
            <span>Hành trình phổ biến</span>
            <h2>Tour nổi bật</h2>
            <p>Những hành trình được yêu thích nhất, được xếp hạng theo số khách đặt thật.</p>
          </div>
          <Link to="/tours">Xem tất cả tour <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? (
          <div className="deep-empty">Đang tải hành trình...</div>
        ) : featuredTours.length ? (
          <div className="deep-tour-grid">
            {featuredTours.map((tour) => (
              <article className="deep-tour-card" key={tour.id}>
                <Link className="deep-tour-image" to={`/tours/${tour.id}`}>
                  {imageMap.get(String(tour.id)) ? (
                    <img src={imageMap.get(String(tour.id))} alt={tour.name} loading="lazy" />
                  ) : (
                    <span className="deep-image-fallback">Ảnh tour đang cập nhật</span>
                  )}
                  <span className="deep-rating">★ <strong>{ratingByTour.has(String(tour.id)) ? ratingByTour.get(String(tour.id)).toFixed(1) : "Mới"}</strong></span>
                  <span className="deep-duration">{tour.durationDays} ngày</span>
                </Link>
                <div className="deep-tour-content">
                  <p>{tour.destination || "Điểm đến đang cập nhật"}</p>
                  <h3><Link to={`/tours/${tour.id}`}>{tour.name}</Link></h3>
                  <span>{tour.description || "Hành trình đang cập nhật thông tin chi tiết."}</span>
                  <div>
                    <small>♙ {bookingCountByTour.get(String(tour.id)) ?? 0} khách đã đặt</small>
                    <strong>{MONEY.format(Number(tour.price) || 0)} <small>/ người</small></strong>
                  </div>
                  <Link to={`/booking/${tour.id}`}>Đặt tour ngay</Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="deep-empty">Chưa có tour đang mở để hiển thị.</div>
        )}
      </section>

      <section className="deep-section deep-destinations" id="destinations">
        <div className="deep-section-heading">
          <div>
            <span>Điểm đến nổi bật</span>
            <h2>Khám phá theo khu vực</h2>
            <p>Mỗi điểm đến là một câu chuyện riêng đang chờ bạn khám phá.</p>
          </div>
          <Link to="/tours">Tất cả điểm đến <span aria-hidden="true">→</span></Link>
        </div>
        {featuredDestinations.length ? (
          <div className="deep-destination-grid">
            {featuredDestinations.map((item) => {
              const imageUrl = getDestinationImage(item, tours, imageMap);
              return (
                <Link
                  className="deep-destination-card"
                  to={`/tours?destination=${encodeURIComponent(item.name)}`}
                  key={item.id}
                >
                  {imageUrl
                    ? <img src={imageUrl} alt={item.name} loading="lazy" />
                    : <span className="deep-image-fallback">Ảnh điểm đến đang cập nhật</span>}
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.province || item.country || "Điểm đến du lịch"}</small>
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="deep-empty">Chưa có điểm đến để hiển thị.</div>
        )}
      </section>

      <section className="deep-section deep-testimonials" id="reviews">
        <div className="deep-section-heading">
          <div>
            <span>Đánh giá khách hàng</span>
            <h2>Những chuyến đi đáng nhớ</h2>
            <p>Phản hồi đã được duyệt từ khách hàng đã trải nghiệm dịch vụ.</p>
          </div>
        </div>
        {reviews.length ? (
          <div className="deep-review-grid">
            {reviews.slice(0, 3).map((review) => {
              const customer = customerById.get(String(review.customerId));
              return (
                <article key={review.id}>
                  <div aria-label={`${review.rating} trên 5 sao`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                  <p>“{review.comment}”</p>
                  <footer>
                    <span aria-hidden="true">{customer?.fullName?.charAt(0)?.toUpperCase() ?? "K"}</span>
                    <span>
                      <strong>{customer?.fullName ?? `Khách hàng #${review.customerId}`}</strong>
                      <small>{review.title || "Du khách TravelTour"}</small>
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="deep-empty">Chưa có đánh giá đã duyệt từ khách hàng.</div>
        )}
      </section>

      <section className="deep-about" id="about">
        <div>
          <span>Về TravelTour</span>
          <h2>Hành trình được thiết kế để trở thành ký ức.</h2>
        </div>
        <p>TravelTour kết nối du khách với các tour du lịch thực tế, thông tin minh bạch và trải nghiệm được quản lý qua hệ thống microservices.</p>
      </section>
    </div>
  );
}
