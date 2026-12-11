import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import TourCard from "../../components/TourCard.jsx";
import { bookingService } from "../../services/bookingService.js";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";
import { getApprovedReviews, getBookingCountByTour, getRatingByTour } from "./homePage.js";

const PAGE_SIZE = 8;

function matchesDuration(tour, duration) {
  if (!duration) return true;
  if (duration === "short") return tour.durationDays <= 3;
  if (duration === "week") return tour.durationDays >= 4 && tour.durationDays <= 7;
  return tour.durationDays > 7;
}

export default function TourListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [destination, setDestination] = useState(searchParams.get("destination") ?? "");
  const [duration, setDuration] = useState(searchParams.get("duration") ?? "");
  const [startDate, setStartDate] = useState(searchParams.get("startDate") ?? "");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") ?? "");
  const [guests, setGuests] = useState(searchParams.get("guests") ?? "");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      tourService.getAll(),
      tourService.getCategories(),
      tourService.getDestinations(),
      bookingService.getAll(),
      reviewService.getAll()
    ])
      .then(([tourResult, categoryResult, destinationResult, bookingResult, reviewResult]) => {
        if (!active) return;
        if (tourResult.status === "fulfilled") setTours(tourResult.value);
        if (categoryResult.status === "fulfilled") setCategories(categoryResult.value);
        if (destinationResult.status === "fulfilled") setDestinations(destinationResult.value);
        if (bookingResult.status === "fulfilled") setBookings(bookingResult.value);
        if (reviewResult.status === "fulfilled") setReviews(getApprovedReviews(reviewResult.value));
        const failures = [tourResult, categoryResult, destinationResult, bookingResult, reviewResult]
          .filter((result) => result.status === "rejected");
        if (failures.length) {
          setError(`Không tải được dữ liệu từ ${failures.length} service. Các phần còn lại vẫn được hiển thị.`);
        }
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Không thể tải danh sách tour."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredTours = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");
    const filtered = tours.filter((tour) => {
      if (tour.status !== "ACTIVE" || !matchesDuration(tour, duration)) return false;
      if (categoryId && String(tour.categoryId) !== categoryId) return false;
      if (destination && (tour.destination ?? "").toLocaleLowerCase("vi") !== destination.toLocaleLowerCase("vi")) return false;
      if (startDate && (tour.endDate ?? "") < startDate) return false;
      if (endDate && (tour.startDate ?? "") > endDate) return false;
      if (guests && Number(tour.availableSeats) < Number(guests)) return false;
      const category = categories.find((item) => item.id === tour.categoryId);
      const searchText = [tour.name, tour.destination, tour.description, category?.name].filter(Boolean).join(" ").toLocaleLowerCase("vi");
      return !query || searchText.includes(query);
    });

    return filtered.sort((left, right) => {
      if (sort === "price-asc") return Number(left.price) - Number(right.price);
      if (sort === "price-desc") return Number(right.price) - Number(left.price);
      if (sort === "start-date") return (left.startDate ?? "").localeCompare(right.startDate ?? "");
      return left.name.localeCompare(right.name, "vi");
    });
  }, [tours, categories, search, categoryId, destination, duration, startDate, endDate, guests, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredTours.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleTours = filteredTours.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const bookingCountByTour = useMemo(() => getBookingCountByTour(bookings), [bookings]);
  const ratingByTour = useMemo(() => getRatingByTour(reviews), [reviews]);

  function resetPage(update) {
    setPage(1);
    update();
  }

  return (
    <div className="tour-list-page">
      <section className="tour-list-heading">
        <div className="eyebrow">CHỌN HÀNH TRÌNH</div>
        <h1>Khám phá tour du lịch</h1>
        <p>Tìm hành trình theo điểm đến, danh mục và thời lượng phù hợp với bạn.</p>
      </section>

      <section className="tour-list-controls" aria-label="Tìm kiếm và lọc tour">
        <label className="tour-search-field">
          Tìm tour
          <input type="search" value={search} onChange={(event) => resetPage(() => setSearch(event.target.value))} placeholder="Tên tour hoặc điểm đến" />
        </label>
        <label>
          Danh mục
          <select value={categoryId} onChange={(event) => resetPage(() => setCategoryId(event.target.value))}>
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>
          Điểm đến
          <select value={destination} onChange={(event) => resetPage(() => setDestination(event.target.value))}>
            <option value="">Tất cả điểm đến</option>
            {destinations.map((item) => <option value={item.name} key={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          Thời lượng
          <select value={duration} onChange={(event) => resetPage(() => setDuration(event.target.value))}>
            <option value="">Mọi thời lượng</option>
            <option value="short">1–3 ngày</option>
            <option value="week">4–7 ngày</option>
            <option value="long">Trên 7 ngày</option>
          </select>
        </label>
        <label>
          Ngày đi
          <input type="date" value={startDate} onChange={(event) => resetPage(() => setStartDate(event.target.value))} />
        </label>
        <label>
          Ngày về
          <input type="date" value={endDate} min={startDate} onChange={(event) => resetPage(() => setEndDate(event.target.value))} />
        </label>
        <label>
          Số khách
          <select value={guests} onChange={(event) => resetPage(() => setGuests(event.target.value))}>
            <option value="">Mọi số khách</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((value) => <option value={value} key={value}>{value} khách</option>)}
          </select>
        </label>
        <label>
          Sắp xếp
          <select value={sort} onChange={(event) => resetPage(() => setSort(event.target.value))}>
            <option value="recommended">Tên tour</option>
            <option value="start-date">Ngày khởi hành</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
          </select>
        </label>
      </section>

      <section className="tour-list-results">
        <div className="tour-list-result-heading">
          <h2>Tour phù hợp</h2>
          <span>{filteredTours.length} kết quả</span>
        </div>
        {error && <div className="form-message error" role="alert">{error}</div>}
        {loading ? <div className="empty-state">Đang tải danh sách tour...</div>
          : !error && visibleTours.length === 0 ? <div className="empty-state">Không tìm thấy tour phù hợp với bộ lọc.</div>
            : <div className="travivu-tour-grid">
              {visibleTours.map((tour, index) => (
                <TourCard
                  tour={tour}
                  index={index}
                  rating={ratingByTour.get(String(tour.id))}
                  bookingCount={bookingCountByTour.get(String(tour.id))}
                  onBook={(selected) => navigate(`/booking/${selected.id}`)}
                  key={tour.id}
                />
              ))}
            </div>}

        {!loading && filteredTours.length > PAGE_SIZE && (
          <nav className="tour-pagination" aria-label="Phân trang danh sách tour">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Trước</button>
            <span>Trang {currentPage} / {pageCount}</span>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Tiếp</button>
          </nav>
        )}
      </section>
    </div>
  );
}
