import { useEffect, useMemo, useState } from "react";
import { customerService } from "../../services/customerService.js";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";
import { filterReviews, getReviewStats, normalizeReviewStatus, REVIEW_STATUS } from "./reviewManagement.js";

const PAGE_SIZE = 7;
const EMPTY_REVIEW = { tourId: "", customerId: "", rating: "5", title: "", comment: "" };
const STATUS_LABELS = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Đã phản hồi"
};

const TABS = [
  { id: "all", label: "Tất cả đánh giá" },
  { id: "PENDING", label: "Chờ kiểm duyệt" },
  { id: "APPROVED", label: "Đã duyệt" },
  { id: "REJECTED", label: "Đã phản hồi" },
  { id: "reported", label: "Bị báo cáo" }
];

function messageOf(cause) {
  return cause instanceof Error ? cause.message : "Có lỗi xảy ra. Vui lòng thử lại.";
}

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("vi-VN", { dateStyle: "short" }).format(date);
}

function ratingStars(rating) {
  return "★★★★★".split("").map((star, index) => (
    <span className={index < Number(rating) ? "is-filled" : ""} key={index}>{star}</span>
  ));
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

async function loadReviewData() {
  const [reviews, tours, customers] = await Promise.all([
    reviewService.getAll(),
    tourService.getAll(),
    customerService.getAll()
  ]);
  const tourById = new Map(tours.map((tour) => [String(tour.id), tour]));
  const customerById = new Map(customers.map((customer) => [String(customer.id), customer]));
  return {
    reviews: reviews.map((review) => ({
      ...review,
      status: normalizeReviewStatus(review),
      tourName: tourById.get(String(review.tourId))?.name ?? `Tour #${review.tourId}`,
      customerName: customerById.get(String(review.customerId))?.fullName ?? `Khách hàng #${review.customerId}`
    })),
    tours,
    customers
  };
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [tours, setTours] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [tourFilter, setTourFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(EMPTY_REVIEW);
  const [moderationForm, setModerationForm] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadReviewData()
      .then(({ reviews: rows, tours: tourRows, customers: customerRows }) => {
        if (!active) return;
        setReviews(rows);
        setTours(tourRows);
        setCustomers(customerRows);
      })
      .catch((cause) => { if (active) setError(messageOf(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredReviews = useMemo(() => filterReviews(reviews, {
    search,
    status: activeTab,
    tourId: tourFilter,
    rating: ratingFilter,
    sortBy
  }), [reviews, search, activeTab, tourFilter, ratingFilter, sortBy]);

  const stats = useMemo(() => getReviewStats(reviews), [reviews]);
  const pageCount = Math.max(1, Math.ceil(filteredReviews.length / PAGE_SIZE));
  const visibleReviews = filteredReviews.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstItem = filteredReviews.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min(page * PAGE_SIZE, filteredReviews.length);
  const counts = {
    all: reviews.length,
    PENDING: stats.pendingCount,
    APPROVED: stats.approvedCount,
    REJECTED: stats.rejectedCount,
    reported: stats.reportedCount
  };

  useEffect(() => {
    setPage(1);
  }, [search, activeTab, tourFilter, ratingFilter, sortBy]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  async function refreshReviews() {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const data = await loadReviewData();
      setReviews(data.reviews);
      setTours(data.tours);
      setCustomers(data.customers);
      setNotice("Đã làm mới danh sách đánh giá.");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setDialog({ mode: "create", review: null });
    setForm({
      ...EMPTY_REVIEW,
      tourId: tours[0] ? String(tours[0].id) : "",
      customerId: customers[0] ? String(customers[0].id) : ""
    });
    setError("");
    setNotice("");
  }

  function openEdit(review) {
    setDialog({ mode: "edit", review });
    setForm({
      tourId: String(review.tourId),
      customerId: String(review.customerId),
      rating: String(review.rating),
      title: review.title ?? "",
      comment: review.comment ?? ""
    });
    setError("");
    setNotice("");
  }

  function openDetails(review) {
    setDialog({ mode: "details", review });
  }

  function openModeration(review) {
    setDialog({ mode: "moderation", review });
    setModerationForm({
      status: review.status ?? REVIEW_STATUS.PENDING,
      adminResponse: review.adminResponse ?? "",
      reported: Boolean(review.reported)
    });
    setError("");
    setNotice("");
  }

  async function saveReview(event) {
    event.preventDefault();
    if (!dialog) return;
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      tourId: Number(form.tourId),
      customerId: Number(form.customerId),
      rating: Number(form.rating),
      title: form.title.trim() || null,
      comment: form.comment.trim()
    };
    try {
      if (dialog.mode === "create") {
        await reviewService.create(payload);
        setNotice("Đã thêm đánh giá.");
      } else {
        await reviewService.update(dialog.review.id, payload);
        setNotice("Đã cập nhật đánh giá.");
      }
      setDialog(null);
      const data = await loadReviewData();
      setReviews(data.reviews);
      setTours(data.tours);
      setCustomers(data.customers);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  async function saveModeration(event) {
    event.preventDefault();
    if (!dialog?.review || !moderationForm) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await reviewService.moderate(dialog.review.id, {
        status: moderationForm.status,
        adminResponse: moderationForm.adminResponse.trim() || null,
        reported: Boolean(moderationForm.reported)
      });
      setReviews((current) => current.map((review) => review.id === updated.id
        ? { ...review, ...updated, status: normalizeReviewStatus(updated) }
        : review));
      setDialog(null);
      setNotice("Đã cập nhật trạng thái và phản hồi đánh giá.");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  async function moderateQuick(review, status) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await reviewService.moderate(review.id, {
        status,
        adminResponse: review.adminResponse ?? null,
        reported: Boolean(review.reported)
      });
      setReviews((current) => current.map((item) => item.id === updated.id
        ? { ...item, ...updated, status: normalizeReviewStatus(updated) }
        : item));
      setNotice(status === REVIEW_STATUS.APPROVED ? "Đã duyệt đánh giá." : "Đã phản hồi đánh giá.");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  async function deleteReview(review) {
    if (!window.confirm(`Xóa đánh giá #${review.id} của ${review.customerName}?`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await reviewService.delete(review.id);
      setReviews((current) => current.filter((item) => item.id !== review.id));
      setDialog(null);
      setNotice("Đã xóa đánh giá.");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    try {
      const headers = ["Mã đánh giá", "Khách hàng", "Tour", "Số sao", "Tiêu đề", "Nội dung", "Ngày đánh giá", "Trạng thái", "Phản hồi quản trị", "Báo cáo"];
      const rows = filteredReviews.map((review) => [
        review.id,
        review.customerName,
        review.tourName,
        review.rating,
        review.title,
        review.comment,
        review.createdAt,
        STATUS_LABELS[review.status],
        review.adminResponse,
        review.reported ? "Có" : "Không"
      ]);
      const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
      const objectUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `travel-tour-reviews-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setNotice(`Đã xuất ${filteredReviews.length} đánh giá ra tệp CSV.`);
      setError("");
    } catch (cause) {
      setError(`Không thể xuất danh sách: ${messageOf(cause)}`);
    }
  }

  const dialogReview = dialog?.review;

  return (
    <div className="admin-content admin-review-page">
      <header className="admin-review-heading">
        <div>
          <div className="admin-eyebrow">REVIEW SERVICE</div>
          <h1>Quản lý Đánh Giá &amp; Phản Hồi</h1>
          <p>Quản trị <span>/</span> Đánh giá</p>
        </div>
        <label className="admin-search admin-review-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm kiếm theo tên khách hàng, tour, nội dung..."
            aria-label="Tìm kiếm đánh giá"
          />
        </label>
        <button className="admin-primary-button" type="button" onClick={openCreate} disabled={!tours.length || !customers.length}>
          <span aria-hidden="true">＋</span> Thêm đánh giá
        </button>
        <button className="admin-secondary-button" type="button" onClick={exportCsv} disabled={loading}>
          <span aria-hidden="true">↓</span> Xuất Excel
        </button>
        <button className="admin-secondary-button admin-review-refresh" type="button" onClick={() => void refreshReviews()} disabled={loading} aria-label="Làm mới đánh giá">↻</button>
      </header>

      {(error || notice) && (
        <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
          <span>{error || notice}</span>
          <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
        </div>
      )}

      <section className="admin-review-stats" aria-label="Thống kê đánh giá">
        <article>
          <span>Điểm đánh giá trung bình</span>
          <strong>{stats.averageRating.toFixed(1)} <small>/5.0</small></strong>
          <div className="admin-review-stat-stars">{ratingStars(Math.round(stats.averageRating))}</div>
          <p>Tổng số: {reviews.length.toLocaleString("vi-VN")} đánh giá</p>
        </article>
        <article>
          <span>Tỷ lệ hài lòng</span>
          <strong>{stats.positiveRate.toFixed(1)}%</strong>
          <p>{stats.positiveCount.toLocaleString("vi-VN")} đánh giá từ 4–5 sao</p>
        </article>
        <article>
          <span>Đánh giá tích cực</span>
          <strong>{stats.positiveCount.toLocaleString("vi-VN")}</strong>
          <p>Đánh giá 4–5 sao</p>
        </article>
        <article className="is-alert">
          <span>Cần phản hồi / xử lý</span>
          <strong>{stats.reportedCount.toLocaleString("vi-VN")}</strong>
          <p>Đánh giá được báo cáo</p>
        </article>
      </section>

      <nav className="admin-review-tabs" aria-label="Lọc đánh giá">
        {TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={activeTab === tab.id ? "is-active" : ""}
            onClick={() => setActiveTab(tab.id)}
          >{tab.label} ({counts[tab.id].toLocaleString("vi-VN")})</button>
        ))}
      </nav>

      <div className="admin-review-toolbar">
        <label>
          <span>Số sao:</span>
          <select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)} aria-label="Lọc theo số sao">
            <option value="">Tất cả</option>
            {[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} sao</option>)}
          </select>
        </label>
        <label>
          <span>Theo tour:</span>
          <select value={tourFilter} onChange={(event) => setTourFilter(event.target.value)} aria-label="Lọc theo tour">
            <option value="">Tất cả</option>
            {tours.map((tour) => <option value={tour.id} key={tour.id}>{tour.name}</option>)}
          </select>
        </label>
        <label>
          <span>Sắp xếp:</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sắp xếp đánh giá">
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="rating-desc">Điểm cao nhất</option>
            <option value="rating-asc">Điểm thấp nhất</option>
          </select>
        </label>
        <span className="admin-toolbar-spacer" />
        <span className="admin-result-count">{filteredReviews.length} đánh giá</span>
      </div>

      <section className="admin-review-table-card" aria-label="Danh sách đánh giá">
        <div className="admin-review-table-scroll">
          <table className="admin-review-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Tour du lịch</th>
                <th>Số sao</th>
                <th>Nội dung đánh giá</th>
                <th>Ngày đánh giá</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleReviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <div className="admin-review-customer">
                      <span aria-hidden="true">{review.customerName.charAt(0).toUpperCase()}</span>
                      <strong>{review.customerName}</strong>
                    </div>
                  </td>
                  <td className="admin-review-tour" title={review.tourName}>{review.tourName}</td>
                  <td><div className="admin-review-stars" aria-label={`${review.rating} sao`}>{ratingStars(review.rating)}</div></td>
                  <td>
                    <strong className="admin-review-title">{review.title || "Đánh giá của khách"}</strong>
                    <p>{review.comment}</p>
                    {review.adminResponse && <small>Phản hồi: {review.adminResponse}</small>}
                  </td>
                  <td>{displayDate(review.createdAt)}</td>
                  <td><span className={`admin-review-status status-${review.status.toLowerCase()}`}>{STATUS_LABELS[review.status]}</span></td>
                  <td>
                    <div className="admin-review-actions">
                      <button type="button" onClick={() => openDetails(review)} title="Xem chi tiết" aria-label={`Xem đánh giá ${review.id}`}>◎</button>
                      <button type="button" onClick={() => openModeration(review)} title="Phản hồi" aria-label={`Phản hồi đánh giá ${review.id}`}>↩</button>
                      <button type="button" onClick={() => openEdit(review)} title="Sửa" aria-label={`Sửa đánh giá ${review.id}`}>✎</button>
                      <button type="button" onClick={() => void deleteReview(review)} title="Xóa" aria-label={`Xóa đánh giá ${review.id}`}>×</button>
                    </div>
                    {review.status === REVIEW_STATUS.PENDING && (
                      <div className="admin-review-quick-actions">
                        <button type="button" disabled={saving} onClick={() => void moderateQuick(review, REVIEW_STATUS.APPROVED)}>Duyệt</button>
                        <button type="button" disabled={saving} onClick={() => void moderateQuick(review, REVIEW_STATUS.REJECTED)}>Phản hồi</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {loading && <tr><td className="admin-review-empty" colSpan={7}>Đang tải đánh giá từ Review Service...</td></tr>}
              {!loading && visibleReviews.length === 0 && (
                <tr><td className="admin-review-empty" colSpan={7}>Chưa có đánh giá phù hợp. Thêm đánh giá mới hoặc thay đổi bộ lọc.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="admin-review-pagination">
          <span>Hiển thị {firstItem} - {lastItem} trong {filteredReviews.length.toLocaleString("vi-VN")} đánh giá</span>
          <div>
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Trước</button>
            <span>Trang {page} / {pageCount}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Sau</button>
          </div>
        </footer>
      </section>

      {dialog && (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
          <section className="admin-modal admin-review-modal" role="dialog" aria-modal="true" aria-labelledby="review-dialog-title">
            <div className="admin-modal-heading">
              <div>
                <h2 id="review-dialog-title">
                  {dialog.mode === "create" ? "Thêm đánh giá" : dialog.mode === "edit" ? "Chỉnh sửa đánh giá" : dialog.mode === "moderation" ? "Kiểm duyệt & phản hồi" : "Chi tiết đánh giá"}
                </h2>
                {dialogReview && <p>Đánh giá #{dialogReview.id}</p>}
              </div>
              <button className="admin-modal-close" type="button" onClick={() => setDialog(null)} aria-label="Đóng">×</button>
            </div>

            {(dialog.mode === "create" || dialog.mode === "edit") && (
              <form className="admin-review-form" onSubmit={saveReview}>
                <label>Tour
                  <select value={form.tourId} onChange={(event) => setForm((current) => ({ ...current, tourId: event.target.value }))} required>
                    <option value="">Chọn tour</option>
                    {tours.map((tour) => <option value={tour.id} key={tour.id}>{tour.name}</option>)}
                  </select>
                </label>
                <label>Khách hàng
                  <select value={form.customerId} onChange={(event) => setForm((current) => ({ ...current, customerId: event.target.value }))} required>
                    <option value="">Chọn khách hàng</option>
                    {customers.map((customer) => <option value={customer.id} key={customer.id}>{customer.fullName} — {customer.email}</option>)}
                  </select>
                </label>
                <label>Điểm đánh giá
                  <select value={form.rating} onChange={(event) => setForm((current) => ({ ...current, rating: event.target.value }))}>
                    {[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} sao</option>)}
                  </select>
                </label>
                <label>Tiêu đề
                  <input value={form.title} maxLength={150} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
                </label>
                <label className="admin-review-full-field">Nội dung
                  <textarea value={form.comment} maxLength={5000} rows={5} onChange={(event) => setForm((current) => ({ ...current, comment: event.target.value }))} required />
                </label>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => setDialog(null)}>Hủy</button>
                  <button className="admin-primary-button" type="submit" disabled={saving}>{saving ? "Đang lưu..." : dialog.mode === "create" ? "Thêm đánh giá" : "Lưu thay đổi"}</button>
                </div>
              </form>
            )}

            {dialog.mode === "moderation" && (
              <form className="admin-review-form" onSubmit={saveModeration}>
                <label>Trạng thái
                  <select value={moderationForm.status} onChange={(event) => setModerationForm((current) => ({ ...current, status: event.target.value }))}>
                    <option value="PENDING">Chờ duyệt</option>
                    <option value="APPROVED">Đã duyệt</option>
                    <option value="REJECTED">Đã phản hồi</option>
                  </select>
                </label>
                <label className="admin-review-full-field">Phản hồi quản trị
                  <textarea value={moderationForm.adminResponse} maxLength={5000} rows={5} onChange={(event) => setModerationForm((current) => ({ ...current, adminResponse: event.target.value }))} placeholder="Nhập nội dung phản hồi cho khách hàng..." />
                </label>
                <label className="admin-review-report-toggle">
                  <input type="checkbox" checked={moderationForm.reported} onChange={(event) => setModerationForm((current) => ({ ...current, reported: event.target.checked }))} />
                  Đánh dấu là nội dung bị báo cáo / cần xử lý
                </label>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => setDialog(null)}>Hủy</button>
                  <button className="admin-primary-button" type="submit" disabled={saving}>{saving ? "Đang lưu..." : "Lưu kiểm duyệt"}</button>
                </div>
              </form>
            )}

            {dialog.mode === "details" && (
              <div className="admin-review-details">
                <div><span>Khách hàng</span><strong>{dialogReview.customerName}</strong></div>
                <div><span>Tour</span><strong>{dialogReview.tourName}</strong></div>
                <div><span>Điểm đánh giá</span><strong>{dialogReview.rating}/5</strong></div>
                <div><span>Ngày đánh giá</span><strong>{displayDate(dialogReview.createdAt)}</strong></div>
                <div><span>Trạng thái</span><strong>{STATUS_LABELS[dialogReview.status]}</strong></div>
                <div><span>Báo cáo</span><strong>{dialogReview.reported ? "Có" : "Không"}</strong></div>
                <div className="admin-review-detail-content"><span>Tiêu đề</span><strong>{dialogReview.title || "Đánh giá của khách"}</strong></div>
                <div className="admin-review-detail-content"><span>Nội dung</span><p>{dialogReview.comment}</p></div>
                <div className="admin-review-detail-content"><span>Phản hồi quản trị</span><p>{dialogReview.adminResponse || "Chưa có phản hồi."}</p></div>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => void deleteReview(dialogReview)}>Xóa đánh giá</button>
                  <button className="admin-secondary-button" type="button" onClick={() => openEdit(dialogReview)}>Chỉnh sửa</button>
                  <button className="admin-primary-button" type="button" onClick={() => openModeration(dialogReview)}>Phản hồi</button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
