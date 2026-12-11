import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { tourService } from "../../services/tourService.js";
import {
  filterAndSortDestinations,
  getDestinationCountries,
  getDestinationRegion,
  getDestinationRegions,
  getDestinationTourCount
} from "./destinationManagement.js";

const PAGE_SIZE = 8;

function errorMessage(cause) {
  return cause instanceof Error ? cause.message : "Không thể tải hình ảnh điểm đến.";
}

function countryLabel(country) {
  const value = country.trim().toLocaleLowerCase("vi");
  return value === "vietnam" || value === "viet nam" || value === "việt nam" ? "Việt Nam" : country;
}

export default function DestinationManagementPanel({
  destinations,
  allDestinations,
  tours,
  search,
  setSearch,
  loading,
  onRefresh,
  onCreate,
  onEdit,
  onDelete
}) {
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [sortBy, setSortBy] = useState("tours-desc");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [imageUrls, setImageUrls] = useState({});
  const [brokenImages, setBrokenImages] = useState({});
  const [imagesLoading, setImagesLoading] = useState(false);
  const [imageError, setImageError] = useState("");

  const regions = useMemo(() => getDestinationRegions(allDestinations), [allDestinations]);
  const countries = useMemo(() => getDestinationCountries(allDestinations), [allDestinations]);
  const sortedDestinations = useMemo(() => filterAndSortDestinations(destinations, {
    region,
    country,
    sortBy,
    tours
  }), [destinations, region, country, sortBy, tours]);
  const pageCount = Math.max(1, Math.ceil(sortedDestinations.length / PAGE_SIZE));
  const currentDestinations = useMemo(
    () => sortedDestinations.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [sortedDestinations, currentPage]
  );
  const rangeStart = sortedDestinations.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, sortedDestinations.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, region, country, sortBy]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, pageCount));
  }, [pageCount]);

  useEffect(() => {
    let active = true;
    const destinationsWithTours = currentDestinations.map((destination) => ({
      destination,
      relatedTours: tours.filter((tour) => String(tour.destinationId) === String(destination.id))
    })).filter(({ relatedTours }) => relatedTours.length > 0);

    setImageUrls({});
    setBrokenImages({});
    setImageError("");
    setImagesLoading(destinationsWithTours.length > 0);

    async function loadImages() {
      const results = await Promise.all(destinationsWithTours.map(async ({ destination, relatedTours }) => {
        const tourImages = await Promise.all(relatedTours.map(async (tour) => {
          try {
            return await tourService.getImages(tour.id);
          } catch (cause) {
            return { error: errorMessage(cause) };
          }
        }));
        const images = tourImages.flatMap((result) => Array.isArray(result) ? result : []);
        const thumbnail = images.find((image) => image.isThumbnail) || images[0];
        const failures = tourImages.filter((result) => !Array.isArray(result));
        return {
          destinationId: destination.id,
          imageUrl: thumbnail?.imageUrl,
          error: !thumbnail && failures.length ? failures[0].error : ""
        };
      }));

      if (!active) return;

      const nextImages = {};
      const failures = [];
      results.forEach((result) => {
        if (result.imageUrl) nextImages[result.destinationId] = result.imageUrl;
        if (result.error) failures.push(result.error);
      });
      setImageUrls(nextImages);
      setImageError(failures.length
        ? `Không tải được ảnh của ${failures.length} điểm đến. ${failures[0]}`
        : "");
      setImagesLoading(false);
    }

    void loadImages();
    return () => { active = false; };
  }, [currentDestinations, tours]);

  function renderImage(destination, compact = false) {
    const imageUrl = imageUrls[destination.id];
    const imageIsBroken = Boolean(brokenImages[destination.id]);
    if (!imageUrl || imageIsBroken) {
      return (
        <div
          className={`admin-destination-image-fallback${compact ? " is-compact" : ""}`}
          title={imageIsBroken ? "URL ảnh từ Tour Service không tải được." : undefined}
        >
          <span aria-hidden="true">⌖</span>
          <small>{imageIsBroken ? "Ảnh không tải được" : imagesLoading ? "Đang tải ảnh..." : "Chưa có ảnh tour"}</small>
        </div>
      );
    }
    return (
      <img
        src={imageUrl}
        alt={`Ảnh điểm đến ${destination.name}`}
        loading="lazy"
        onError={() => {
          setBrokenImages((current) => ({ ...current, [destination.id]: true }));
        }}
      />
    );
  }

  return (
    <div className="admin-destination-content">
      {imageError && <p className="admin-destination-error" role="alert">{imageError}</p>}
      <div className="admin-destination-heading">
        <div>
          <h1>Quản lý Điểm Đến</h1>
          <p>Quản trị <span>/</span> Điểm đến</p>
        </div>
        <label className="admin-search admin-destination-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm kiếm điểm đến..."
            aria-label="Tìm kiếm điểm đến"
          />
        </label>
        <button className="admin-destination-create" type="button" onClick={onCreate}>
          <span aria-hidden="true">＋</span> Thêm điểm đến
        </button>
        <button className="admin-secondary-button admin-destination-refresh" type="button" onClick={onRefresh} disabled={loading} aria-label="Làm mới điểm đến">↻</button>
      </div>

      <div className="admin-destination-filters">
        <label>
          <span>Khu vực:</span>
          <select value={region} onChange={(event) => setRegion(event.target.value)} aria-label="Lọc theo khu vực">
            <option value="">Tất cả</option>
            {regions.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>Quốc gia:</span>
          <select value={country} onChange={(event) => setCountry(event.target.value)} aria-label="Lọc theo quốc gia">
            <option value="">Tất cả quốc gia</option>
            {countries.map((item) => <option value={item} key={item}>{countryLabel(item)}</option>)}
          </select>
        </label>
        <label className="admin-destination-sort">
          <span>Sắp xếp theo:</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sắp xếp điểm đến">
            <option value="tours-desc">Số lượng tour nhiều nhất</option>
            <option value="tours-asc">Số lượng tour ít nhất</option>
            <option value="name-asc">Tên A–Z</option>
            <option value="name-desc">Tên Z–A</option>
          </select>
        </label>
        <div className="admin-destination-view-toggle" role="group" aria-label="Kiểu hiển thị">
          <button className={viewMode === "grid" ? "is-active" : ""} type="button" onClick={() => setViewMode("grid")} aria-label="Xem dạng lưới" aria-pressed={viewMode === "grid"}>▦</button>
          <button className={viewMode === "list" ? "is-active" : ""} type="button" onClick={() => setViewMode("list")} aria-label="Xem dạng danh sách" aria-pressed={viewMode === "list"}>☷</button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="admin-destination-grid">
          {currentDestinations.map((destination) => {
            const tourCount = getDestinationTourCount(destination, tours);
            return (
              <article className="admin-destination-card" key={destination.id}>
                <div className="admin-destination-card-image">
                  {renderImage(destination)}
                  <div className="admin-destination-image-actions">
                    <button className="admin-icon-button" type="button" onClick={() => onEdit(destination)} aria-label={`Sửa ${destination.name}`}>✎</button>
                    <button className="admin-icon-button is-danger" type="button" onClick={() => onDelete(destination)} aria-label={`Xóa ${destination.name}`}>▤</button>
                  </div>
                </div>
                <div className="admin-destination-card-content">
                  <h2>{destination.name}</h2>
                  <p className="admin-destination-region">{getDestinationRegion(destination)} · {countryLabel(destination.country || "Chưa rõ quốc gia")}</p>
                  <p className="admin-destination-description">{destination.description || "Chưa có mô tả cho điểm đến này."}</p>
                  <div className="admin-destination-card-footer">
                    <span className="admin-destination-tour-count">{tourCount} tour đang chạy</span>
                    {tourCount > 0
                      ? <Link to={`/admin/tours?search=${encodeURIComponent(destination.name)}`}>Xem tour</Link>
                      : <span className="admin-destination-no-tours">Chưa có tour</span>}
                  </div>
                </div>
              </article>
            );
          })}
          {!loading && sortedDestinations.length === 0 && <p className="admin-destination-empty">Không tìm thấy điểm đến phù hợp.</p>}
          {loading && sortedDestinations.length === 0 && <p className="admin-destination-empty">Đang tải điểm đến từ Tour Service...</p>}
        </div>
      ) : (
        <div className="admin-destination-list-card">
          <div className="admin-table-scroll">
            <table className="admin-data-table admin-destination-table">
              <thead>
                <tr><th>ẢNH</th><th>TÊN ĐIỂM ĐẾN</th><th>KHU VỰC</th><th>TỈNH / THÀNH</th><th>QUỐC GIA</th><th>SỐ TOUR</th><th>THAO TÁC</th></tr>
              </thead>
              <tbody>
                {currentDestinations.map((destination) => (
                  <tr key={destination.id}>
                    <td><div className="admin-destination-list-image">{renderImage(destination, true)}</div></td>
                    <td><strong className="admin-primary-cell">{destination.name}</strong><small>{destination.description || "—"}</small></td>
                    <td>{getDestinationRegion(destination)}</td>
                    <td>{destination.province || "—"}</td>
                    <td>{countryLabel(destination.country || "—")}</td>
                    <td>{getDestinationTourCount(destination, tours)}</td>
                    <td><div className="admin-row-actions"><button className="admin-icon-button" type="button" onClick={() => onEdit(destination)} aria-label={`Sửa ${destination.name}`}>✎</button><button className="admin-icon-button is-danger" type="button" onClick={() => onDelete(destination)} aria-label={`Xóa ${destination.name}`}>▤</button></div></td>
                  </tr>
                ))}
                {!loading && sortedDestinations.length === 0 && <tr><td className="admin-empty-row" colSpan={7}>Không tìm thấy điểm đến phù hợp.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="admin-destination-pagination">
        <span>Hiển thị {rangeStart}–{rangeEnd} trong tổng số {sortedDestinations.length} điểm đến</span>
        <div>
          <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1}>Trước</button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
            <button type="button" className={currentPage === page ? "is-active" : ""} key={page} onClick={() => setCurrentPage(page)} aria-current={currentPage === page ? "page" : undefined}>{page}</button>
          ))}
          <button type="button" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} disabled={currentPage === pageCount}>Sau</button>
        </div>
      </div>
    </div>
  );
}
