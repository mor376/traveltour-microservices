import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tourService } from "../../services/tourService.js";
import { filterAndSortTours, getTourStatusCounts, TOUR_PAGE_SIZE } from "./tourManagement.js";

const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0
});

function displayDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

function errorMessage(cause) {
  return cause instanceof Error ? cause.message : "Không thể tải hình ảnh tour.";
}

export default function TourManagementPanel({
  tours,
  allTours,
  categories,
  destinations,
  search,
  setSearch,
  loading,
  onRefresh,
  onCreate,
  onEdit,
  onDelete
}) {
  const [imagesByTour, setImagesByTour] = useState({});
  const [brokenImages, setBrokenImages] = useState({});
  const [imageError, setImageError] = useState("");
  const [imagesLoading, setImagesLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [destinationFilter, setDestinationFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("list");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;

    async function loadImages() {
      const results = await Promise.all(allTours.map(async (tour) => {
        try {
          return { tourId: tour.id, images: await tourService.getImages(tour.id) };
        } catch (cause) {
          return { tourId: tour.id, error: errorMessage(cause) };
        }
      }));

      if (!active) return;

      const nextImages = {};
      const failures = [];
      results.forEach((result) => {
        if (result.error) {
          failures.push(result.error);
          return;
        }
        const thumbnail = result.images.find((image) => image.isThumbnail) || result.images[0];
        if (thumbnail) nextImages[result.tourId] = thumbnail.imageUrl;
      });

      setImagesByTour(nextImages);
      setImagesLoading(false);
      setImageError(failures.length
        ? `Không tải được ảnh của ${failures.length} tour. ${failures[0]}`
        : "");
    }

    setImagesByTour({});
    setBrokenImages({});
    setImageError("");
    setImagesLoading(true);
    void loadImages();
    return () => { active = false; };
  }, [allTours]);

  const statusCounts = getTourStatusCounts(allTours);
  const filteredTours = filterAndSortTours(tours, {
    statusFilter,
    destinationFilter,
    categoryFilter,
    priceFilter,
    sortBy,
    destinations
  });
  const pageCount = Math.max(1, Math.ceil(filteredTours.length / TOUR_PAGE_SIZE));
  const currentTours = filteredTours.slice((currentPage - 1) * TOUR_PAGE_SIZE, currentPage * TOUR_PAGE_SIZE);
  const rangeStart = filteredTours.length ? (currentPage - 1) * TOUR_PAGE_SIZE + 1 : 0;
  const rangeEnd = Math.min(currentPage * TOUR_PAGE_SIZE, filteredTours.length);
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : [...new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])]
      .filter((page) => page >= 1 && page <= pageCount)
      .sort((left, right) => left - right);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, destinationFilter, categoryFilter, priceFilter, sortBy, search]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, pageCount));
  }, [pageCount]);

  function statusLabel(status) {
    if (status === "ACTIVE") return "Đang hoạt động";
    if (status === "DRAFT") return "Bản nháp";
    return "Tạm ngưng";
  }

  function statusClass(status) {
    if (status === "ACTIVE") return "status-active";
    if (status === "DRAFT") return "status-pending";
    return "status-muted";
  }

  return (
    <div className="admin-tour-management">
      <nav className="admin-tour-status-tabs" aria-label="Trạng thái tour">
        <button className={statusFilter === "ALL" ? "is-active" : ""} type="button" onClick={() => setStatusFilter("ALL")} aria-pressed={statusFilter === "ALL"}>
          Tất cả tour <strong>{allTours.length}</strong>
        </button>
        <button className={statusFilter === "ACTIVE" ? "is-active" : ""} type="button" onClick={() => setStatusFilter("ACTIVE")} aria-pressed={statusFilter === "ACTIVE"}>
          Đang hoạt động <strong>{statusCounts.active}</strong>
        </button>
        <button className={statusFilter === "PAUSED" ? "is-active" : ""} type="button" onClick={() => setStatusFilter("PAUSED")} aria-pressed={statusFilter === "PAUSED"}>
          Tạm ngưng <strong>{statusCounts.paused}</strong>
        </button>
        <button className={statusFilter === "DRAFT" ? "is-active" : ""} type="button" onClick={() => setStatusFilter("DRAFT")} aria-pressed={statusFilter === "DRAFT"}>
          Bản nháp <strong>{statusCounts.draft}</strong>
        </button>
      </nav>

      <section className="admin-tour-list-card">
        <div className="admin-tour-filters">
          <label className="admin-search admin-tour-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Tìm kiếm tour..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Tìm kiếm tour"
            />
          </label>
          <label className="admin-tour-filter">
            <span>Điểm đến</span>
            <select value={destinationFilter} onChange={(event) => setDestinationFilter(event.target.value)} aria-label="Lọc theo điểm đến">
              <option value="">Tất cả điểm đến</option>
              {destinations.map((destination) => <option value={String(destination.id)} key={destination.id}>{destination.name}</option>)}
            </select>
          </label>
          <label className="admin-tour-filter">
            <span>Danh mục</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Lọc theo danh mục">
              <option value="">Tất cả danh mục</option>
              {categories.map((category) => <option value={String(category.id)} key={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="admin-tour-filter admin-tour-price-filter">
            <span>Giá</span>
            <select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value)} aria-label="Lọc theo mức giá">
              <option value="ALL">Mọi mức giá</option>
              <option value="UNDER_3000000">Dưới 3.000.000 ₫</option>
              <option value="3000000_5000000">3.000.000–5.000.000 ₫</option>
              <option value="OVER_5000000">Trên 5.000.000 ₫</option>
            </select>
          </label>
          <div className="admin-tour-list-tools">
            <div className="admin-tour-view-toggle" role="group" aria-label="Chế độ xem">
              <button className={viewMode === "grid" ? "is-active" : ""} type="button" onClick={() => setViewMode("grid")} aria-label="Xem dạng lưới" aria-pressed={viewMode === "grid"}>▦</button>
              <button className={viewMode === "list" ? "is-active" : ""} type="button" onClick={() => setViewMode("list")} aria-label="Xem dạng danh sách" aria-pressed={viewMode === "list"}>☷</button>
            </div>
            <label className="admin-tour-filter admin-tour-sort">
              <span>Sắp xếp theo</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sắp xếp tour">
                <option value="newest">Mã tour mới nhất</option>
                <option value="departure">Ngày khởi hành gần nhất</option>
                <option value="price-asc">Giá thấp đến cao</option>
                <option value="price-desc">Giá cao đến thấp</option>
                <option value="name">Tên A–Z</option>
              </select>
            </label>
          </div>
        </div>

        <div className="admin-tour-actions">
          <span>{filteredTours.length} kết quả</span>
          <button className="admin-secondary-button" type="button" onClick={onRefresh} disabled={loading}>
            ↻ Làm mới
          </button>
          <button className="admin-tour-create" type="button" onClick={onCreate}>
            <span aria-hidden="true">＋</span> Thêm tour mới
          </button>
        </div>

        {imageError && <p className="admin-tour-image-error" role="alert">{imageError}</p>}

        {viewMode === "list" ? <div className="admin-table-scroll">
          <table className="admin-data-table admin-tour-table">
            <thead>
              <tr>
                <th>MÃ TOUR</th>
                <th>HÌNH ẢNH</th>
                <th>TÊN TOUR</th>
                <th>ĐIỂM ĐẾN</th>
                <th>THỜI LƯỢNG</th>
                <th>GIÁ</th>
                <th>TRẠNG THÁI</th>
                <th>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {currentTours.map((tour) => (
                <tr key={tour.id}>
                  <td className="admin-id">#{tour.id}</td>
                  <td>
                    <div className="admin-tour-thumbnail">
                      {imagesByTour[tour.id] && !brokenImages[tour.id]
                        ? <img
                          src={imagesByTour[tour.id]}
                          alt={`Ảnh ${tour.name}`}
                          loading="lazy"
                          onError={() => {
                            setBrokenImages((current) => ({ ...current, [tour.id]: true }));
                            setImageError((current) => current || `Không hiển thị được ảnh của tour "${tour.name}". Kiểm tra URL ảnh trong Tour Service.`);
                          }}
                        />
                        : <span>{brokenImages[tour.id] ? "Ảnh lỗi" : imagesLoading ? "..." : "Chưa có ảnh"}</span>}
                    </div>
                  </td>
                  <td>
                    <strong className="admin-primary-cell">{tour.name}</strong>
                    <small>Khởi hành {displayDate(tour.startDate)}</small>
                  </td>
                  <td>{tour.destination}</td>
                  <td>{tour.durationDays} ngày</td>
                  <td className="admin-price">{money.format(tour.price)}</td>
                  <td>
                    <span className={`admin-status ${statusClass(tour.status)}`}>
                      {statusLabel(tour.status)}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions admin-tour-row-actions">
                      <Link className="admin-icon-button" to={`/tours/${tour.id}`} aria-label={`Xem tour ${tour.name}`}>◎</Link>
                      <button className="admin-icon-button" type="button" onClick={() => onEdit(tour)} aria-label={`Sửa tour ${tour.name}`}>✎</button>
                      <button className="admin-icon-button is-danger" type="button" onClick={() => onDelete(tour)} aria-label={`Xóa tour ${tour.name}`}>×</button>
                      <Link className="admin-icon-button" to={`/admin/tour-images?tourId=${tour.id}`} aria-label={`Quản lý ảnh ${tour.name}`}>▧</Link>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && <tr><td className="admin-empty-row" colSpan={8}>Đang tải dữ liệu từ backend...</td></tr>}
              {!loading && filteredTours.length === 0 && <tr><td className="admin-empty-row" colSpan={8}>Không tìm thấy tour phù hợp.</td></tr>}
            </tbody>
          </table>
        </div> : <div className="admin-tour-grid">
          {currentTours.map((tour) => (
            <article className="admin-tour-card" key={tour.id}>
              <div className="admin-tour-card-image">
                {imagesByTour[tour.id] && !brokenImages[tour.id]
                  ? <img
                    src={imagesByTour[tour.id]}
                    alt={`Ảnh ${tour.name}`}
                    loading="lazy"
                    onError={() => {
                      setBrokenImages((current) => ({ ...current, [tour.id]: true }));
                      setImageError((current) => current || `Không hiển thị được ảnh của tour "${tour.name}". Kiểm tra URL ảnh trong Tour Service.`);
                    }}
                  />
                  : <span>{brokenImages[tour.id] ? "Ảnh lỗi" : imagesLoading ? "..." : "Chưa có ảnh"}</span>}
              </div>
              <div className="admin-tour-card-content">
                <div className="admin-tour-card-title">
                  <strong>{tour.name}</strong>
                  <span className={`admin-status ${statusClass(tour.status)}`}>{statusLabel(tour.status)}</span>
                </div>
                <p>{tour.destination} · {tour.durationDays} ngày</p>
                <small>Khởi hành {displayDate(tour.startDate)}</small>
                <div className="admin-tour-card-footer">
                  <strong>{money.format(tour.price)}</strong>
                  <div className="admin-row-actions admin-tour-row-actions">
                    <Link className="admin-icon-button" to={`/tours/${tour.id}`} aria-label={`Xem tour ${tour.name}`}>◎</Link>
                    <button className="admin-icon-button" type="button" onClick={() => onEdit(tour)} aria-label={`Sửa tour ${tour.name}`}>✎</button>
                    <button className="admin-icon-button is-danger" type="button" onClick={() => onDelete(tour)} aria-label={`Xóa tour ${tour.name}`}>×</button>
                    <Link className="admin-icon-button" to={`/admin/tour-images?tourId=${tour.id}`} aria-label={`Quản lý ảnh ${tour.name}`}>▧</Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {!loading && filteredTours.length === 0 && <div className="admin-empty-row">Không tìm thấy tour phù hợp.</div>}
        </div>}
        {loading && viewMode === "grid" && <div className="admin-empty-row">Đang tải dữ liệu từ backend...</div>}
        <div className="admin-table-footer">
          <span>Hiển thị <strong>{rangeStart}–{rangeEnd}</strong> trên <strong>{filteredTours.length}</strong> tour</span>
          <span>Dữ liệu đồng bộ từ Tour Service</span>
        </div>
        <nav className="admin-tour-pagination" aria-label="Phân trang danh sách tour">
          <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1}>Trước</button>
          {pageNumbers.map((page, index) => (
            <span className="admin-tour-page-group" key={page}>
              {index > 0 && pageNumbers[index - 1] < page - 1 && <span aria-hidden="true">…</span>}
              <button className={page === currentPage ? "is-active" : ""} type="button" onClick={() => setCurrentPage(page)} aria-current={page === currentPage ? "page" : undefined}>{page}</button>
            </span>
          ))}
          <button type="button" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} disabled={currentPage === pageCount}>Sau</button>
        </nav>
      </section>
    </div>
  );
}
