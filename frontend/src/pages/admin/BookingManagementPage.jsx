import { useEffect, useMemo, useState } from "react";
import { bookingService } from "../../services/bookingService.js";
import { tourService } from "../../services/tourService.js";
import { filterBookings, getBookingStatusKey, getPrimaryPayment } from "./bookingManagement.js";

const PAGE_SIZE = 7;
const MONEY = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

const STATUS_TABS = [
  { id: "all", label: "Tất cả đơn" },
  { id: "pending", label: "Chờ xác nhận" },
  { id: "paid", label: "Đã thanh toán" },
  { id: "processing", label: "Đang xử lý" },
  { id: "cancelled", label: "Đã hủy" }
];

const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  paid: "Đã thanh toán",
  processing: "Đang xử lý",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  refunded: "Đã hoàn tiền"
};

const PAYMENT_METHOD_LABELS = {
  BANK_TRANSFER: "Chuyển khoản",
  CREDIT_CARD: "Thẻ tín dụng",
  CASH: "Tiền mặt",
  VNPAY: "VNPay",
  MOMO: "Ví MoMo"
};

function messageOf(cause) {
  return cause instanceof Error ? cause.message : "Có lỗi xảy ra. Vui lòng thử lại.";
}

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("vi-VN").format(date);
}

function displayDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function paymentMethodLabel(method) {
  return PAYMENT_METHOD_LABELS[method] ?? method ?? "Chưa ghi nhận";
}

function bookingStatusClass(booking) {
  return getBookingStatusKey(booking);
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

async function loadBookingData() {
  const [bookings, tours] = await Promise.all([bookingService.getAll(), tourService.getAll()]);
  const paymentResults = await Promise.allSettled(bookings.map((booking) => bookingService.getPayments(booking.id)));
  const tourById = new Map(tours.map((tour) => [String(tour.id), tour]));
  const paymentErrors = [];
  const records = bookings.map((booking, index) => {
    const result = paymentResults[index];
    if (result.status === "rejected") paymentErrors.push(booking.bookingCode || `#${booking.id}`);
    return {
      ...booking,
      tourName: tourById.get(String(booking.tourId))?.name ?? `Tour #${booking.tourId}`,
      payments: result.status === "fulfilled" ? result.value : []
    };
  });
  return { bookings: records, paymentErrors };
}

function bookingUpdatePayload(booking, values = {}) {
  return {
    customerName: values.customerName ?? booking.customerName,
    customerEmail: values.customerEmail ?? booking.customerEmail,
    customerPhone: values.customerPhone ?? booking.customerPhone,
    travelDate: values.travelDate ?? booking.travelDate,
    status: values.status ?? booking.status
  };
}

export default function BookingManagementPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(null);
  const [printBooking, setPrintBooking] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadBookingData()
      .then(({ bookings: rows, paymentErrors }) => {
        if (!active) return;
        setBookings(rows);
        if (paymentErrors.length) {
          setError(`Không tải được thông tin thanh toán của ${paymentErrors.length} đơn: ${paymentErrors.join(", ")}.`);
        }
      })
      .catch((cause) => { if (active) setError(messageOf(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!printBooking) return undefined;
    const clearPrint = () => setPrintBooking(null);
    const timer = window.setTimeout(() => window.print(), 100);
    window.addEventListener("afterprint", clearPrint);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", clearPrint);
    };
  }, [printBooking]);

  const filteredBookings = useMemo(() => filterBookings(bookings, {
    search,
    status: activeTab,
    paymentMethod,
    startDate,
    endDate,
    sortBy
  }), [bookings, search, activeTab, paymentMethod, startDate, endDate, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const visibleBookings = filteredBookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstItem = filteredBookings.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min(page * PAGE_SIZE, filteredBookings.length);
  const pendingBookings = filteredBookings.filter((booking) => booking.status === "PENDING");
  const paymentMethods = [...new Set(bookings.flatMap((booking) => booking.payments.map((payment) => payment.paymentMethod)).filter(Boolean))].sort();
  const counts = {
    all: bookings.length,
    pending: bookings.filter((booking) => booking.status === "PENDING").length,
    paid: bookings.filter((booking) => booking.payments.some((payment) => payment.paymentStatus === "PAID")).length,
    processing: bookings.filter((booking) => booking.payments.some((payment) => payment.paymentStatus === "PENDING")).length,
    cancelled: bookings.filter((booking) => booking.status === "CANCELLED").length
  };

  useEffect(() => {
    setPage(1);
  }, [search, activeTab, paymentMethod, startDate, endDate, sortBy]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  async function refreshBookings() {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const { bookings: rows, paymentErrors } = await loadBookingData();
      setBookings(rows);
      if (paymentErrors.length) {
        setError(`Không tải được thông tin thanh toán của ${paymentErrors.length} đơn: ${paymentErrors.join(", ")}.`);
      } else {
        setNotice("Đã làm mới danh sách đơn đặt.");
      }
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setLoading(false);
    }
  }

  async function saveBooking(booking, values) {
    setSavingId(booking.id);
    setError("");
    setNotice("");
    try {
      const updated = await bookingService.update(booking.id, bookingUpdatePayload(booking, values));
      setBookings((current) => current.map((item) => item.id === updated.id ? { ...item, ...updated } : item));
      setNotice(`Đã cập nhật đơn ${booking.bookingCode || `#${booking.id}`}.`);
      setDialog(null);
      setForm(null);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSavingId(null);
    }
  }

  async function confirmBooking(booking) {
    if (booking.status !== "PENDING") return;
    setSavingId(booking.id);
    setError("");
    setNotice("");
    try {
      const updated = await bookingService.update(booking.id, bookingUpdatePayload(booking, { status: "CONFIRMED" }));
      setBookings((current) => current.map((item) => item.id === updated.id ? { ...item, ...updated } : item));
      setNotice(`Đã xác nhận đơn ${booking.bookingCode || `#${booking.id}`}.`);
    } catch (cause) {
      setError(`Không thể xác nhận đơn ${booking.bookingCode || `#${booking.id}`}: ${messageOf(cause)}`);
    } finally {
      setSavingId(null);
    }
  }

  async function confirmVisibleBookings() {
    if (!pendingBookings.length) return;
    const message = `Xác nhận ${pendingBookings.length} đơn đang chờ trong kết quả hiện tại?`;
    if (!window.confirm(message)) return;
    setBulkSaving(true);
    setError("");
    setNotice("");
    const results = await Promise.allSettled(pendingBookings.map((booking) =>
      bookingService.update(booking.id, bookingUpdatePayload(booking, { status: "CONFIRMED" }))
    ));
    const updatedBookings = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
    const updatedById = new Map(updatedBookings.map((booking) => [booking.id, booking]));
    setBookings((current) => current.map((booking) => updatedById.has(booking.id)
      ? { ...booking, ...updatedById.get(booking.id) }
      : booking));
    setBulkSaving(false);
    const failedCount = results.length - updatedBookings.length;
    if (failedCount) {
      setError(`Đã xác nhận ${updatedBookings.length}/${results.length} đơn; ${failedCount} đơn thất bại. Kiểm tra API hoặc thông tin tour/khách hàng.`);
    } else {
      setNotice(`Đã xác nhận ${updatedBookings.length} đơn.`);
    }
  }

  function openDetails(booking) {
    setDialog({ mode: "details", booking });
    setForm(null);
  }

  function openEdit(booking) {
    setDialog({ mode: "edit", booking });
    setForm({
      customerName: booking.customerName ?? "",
      customerEmail: booking.customerEmail ?? "",
      customerPhone: booking.customerPhone ?? "",
      travelDate: booking.travelDate ?? "",
      status: booking.status ?? "PENDING"
    });
    setError("");
    setNotice("");
  }

  function exportCsv() {
    try {
      const headers = ["Mã đơn", "Khách hàng", "Email", "Số điện thoại", "Tour", "Ngày khởi hành", "Số khách", "Tổng tiền", "Phương thức thanh toán", "Thanh toán", "Trạng thái đơn"];
      const rows = filteredBookings.map((booking) => {
        const payment = getPrimaryPayment(booking);
        return [
          booking.bookingCode || booking.id,
          booking.customerName,
          booking.customerEmail,
          booking.customerPhone,
          booking.tourName,
          booking.travelDate,
          booking.participantCount,
          booking.totalPrice,
          paymentMethodLabel(payment?.paymentMethod),
          payment?.paymentStatus,
          booking.status
        ];
      });
      const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
      const objectUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `travel-tour-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setNotice(`Đã xuất ${filteredBookings.length} đơn ra tệp CSV tương thích Excel.`);
      setError("");
    } catch (cause) {
      setError(`Không thể xuất danh sách: ${messageOf(cause)}`);
    }
  }

  function requestPrint(booking) {
    setPrintBooking(booking);
  }

  const activePrintBooking = printBooking;
  const dialogBooking = dialog?.booking;
  const dialogPayment = dialogBooking ? getPrimaryPayment(dialogBooking) : null;

  return (
    <div className="admin-content admin-booking-page">
      <header className="admin-booking-heading">
        <div>
          <div className="admin-eyebrow">BOOKING SERVICE</div>
          <h1>Quản lý Đơn Đặt Tour (Booking)</h1>
          <p>Quản trị <span>/</span> Đơn hàng</p>
        </div>
        <label className="admin-search admin-booking-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm mã đơn, khách hàng, số điện thoại..."
            aria-label="Tìm mã đơn, khách hàng hoặc số điện thoại"
          />
        </label>
        <button className="admin-secondary-button" type="button" onClick={exportCsv} disabled={loading}>
          <span aria-hidden="true">↓</span> Xuất Excel
        </button>
        <button className="admin-secondary-button admin-booking-refresh" type="button" onClick={() => void refreshBookings()} disabled={loading} aria-label="Làm mới đơn đặt">↻</button>
      </header>

      {(error || notice) && (
        <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
          <span>{error || notice}</span>
          <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
        </div>
      )}

      <nav className="admin-booking-tabs" aria-label="Lọc đơn theo trạng thái">
        {STATUS_TABS.map((tab) => (
          <button
            className={activeTab === tab.id ? "is-active" : ""}
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
          >{tab.label} ({counts[tab.id].toLocaleString("vi-VN")})</button>
        ))}
      </nav>

      <div className="admin-booking-filters">
        <label className="admin-booking-inline-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm kiếm..."
            aria-label="Tìm kiếm đơn"
          />
        </label>
        <label className="admin-booking-filter">
          <span className="admin-booking-filter-icon" aria-hidden="true">◇</span>
          <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} aria-label="Lọc theo phương thức thanh toán">
            <option value="">Phương thức thanh toán</option>
            {paymentMethods.map((method) => <option value={method} key={method}>{paymentMethodLabel(method)}</option>)}
          </select>
        </label>
        <div className="admin-booking-date-filter">
          <label><span>Ngày đi từ</span><input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} aria-label="Ngày khởi hành từ" /></label>
          <span aria-hidden="true">–</span>
          <label><span>đến</span><input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} aria-label="Ngày khởi hành đến" /></label>
        </div>
        <button
          className="admin-secondary-button admin-booking-quick-confirm"
          type="button"
          onClick={() => void confirmVisibleBookings()}
          disabled={!pendingBookings.length || bulkSaving || loading}
        >
          <span aria-hidden="true">✓</span> Duyệt nhanh {pendingBookings.length ? `(${pendingBookings.length})` : "đơn hàng"}
        </button>
        <label className="admin-booking-sort">
          <span>Sắp xếp theo:</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sắp xếp đơn hàng">
            <option value="newest">Đơn mới nhất</option>
            <option value="oldest">Đơn cũ nhất</option>
            <option value="amount-desc">Tổng tiền cao nhất</option>
          </select>
        </label>
      </div>

      <section className="admin-booking-table-card" aria-label="Danh sách đơn đặt tour">
        <div className="admin-booking-table-scroll">
          <table className="admin-booking-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tour đặt</th>
                <th>Ngày khởi hành</th>
                <th>Số khách</th>
                <th>Tổng tiền</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleBookings.map((booking) => {
                const payment = getPrimaryPayment(booking);
                const status = bookingStatusClass(booking);
                return (
                  <tr key={booking.id}>
                    <td className="admin-booking-code">{booking.bookingCode || `#${booking.id}`}</td>
                    <td>
                      <strong>{booking.customerName || "—"}</strong>
                      <small>{booking.customerPhone || booking.customerEmail || "—"}</small>
                    </td>
                    <td className="admin-booking-tour" title={booking.tourName}>{booking.tourName}</td>
                    <td>{displayDate(booking.travelDate)}</td>
                    <td>{booking.participantCount} người</td>
                    <td className="admin-booking-total">{MONEY.format(Number(booking.totalPrice) || 0)}</td>
                    <td>
                      <span className="admin-booking-method">{paymentMethodLabel(payment?.paymentMethod)}</span>
                    </td>
                    <td>
                      <span className={`admin-booking-status status-${status}`}>{STATUS_LABELS[status]}</span>
                    </td>
                    <td>
                      <div className="admin-booking-actions">
                        <button type="button" onClick={() => openDetails(booking)} aria-label={`Xem đơn ${booking.bookingCode || booking.id}`} title="Xem chi tiết">◎</button>
                        <button type="button" onClick={() => openEdit(booking)} aria-label={`Sửa đơn ${booking.bookingCode || booking.id}`} title="Chỉnh sửa">✎</button>
                        <button type="button" onClick={() => requestPrint(booking)} aria-label={`In đơn ${booking.bookingCode || booking.id}`} title="In đơn">▤</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {loading && <tr><td className="admin-booking-empty" colSpan={9}>Đang tải đơn đặt từ Booking Service...</td></tr>}
              {!loading && visibleBookings.length === 0 && <tr><td className="admin-booking-empty" colSpan={9}>Không tìm thấy đơn đặt phù hợp.</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="admin-booking-pagination">
          <span>Hiển thị {firstItem} - {lastItem} trong {filteredBookings.length.toLocaleString("vi-VN")} đơn đặt</span>
          <div>
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Trước</button>
            <span>Trang {page} / {pageCount}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Sau</button>
          </div>
        </footer>
      </section>

      {dialog && dialogBooking && (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
          <section className="admin-modal admin-booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-dialog-title">
            <div className="admin-modal-heading">
              <div>
                <h2 id="booking-dialog-title">{dialog.mode === "edit" ? "Chỉnh sửa đơn đặt" : "Chi tiết đơn đặt"}</h2>
                <p>{dialogBooking.bookingCode || `#${dialogBooking.id}`}</p>
              </div>
              <button className="admin-modal-close" type="button" onClick={() => setDialog(null)} aria-label="Đóng">×</button>
            </div>
            {dialog.mode === "edit" ? (
              <form className="admin-booking-edit-form" onSubmit={(event) => { event.preventDefault(); void saveBooking(dialogBooking, form); }}>
                <label>Họ tên khách hàng<input value={form.customerName} onChange={(event) => setForm((current) => ({ ...current, customerName: event.target.value }))} maxLength={150} required /></label>
                <label>Email<input type="email" value={form.customerEmail} onChange={(event) => setForm((current) => ({ ...current, customerEmail: event.target.value }))} maxLength={254} required /></label>
                <label>Số điện thoại<input value={form.customerPhone} onChange={(event) => setForm((current) => ({ ...current, customerPhone: event.target.value }))} maxLength={30} required /></label>
                <label>Ngày khởi hành<input type="date" value={form.travelDate} onChange={(event) => setForm((current) => ({ ...current, travelDate: event.target.value }))} required /></label>
                <label>Trạng thái
                  <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
                    <option value="PENDING">Chờ xác nhận</option>
                    <option value="CONFIRMED">Đã xác nhận</option>
                    <option value="CANCELLED">Đã hủy</option>
                  </select>
                </label>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => setDialog(null)}>Hủy</button>
                  <button className="admin-primary-button" type="submit" disabled={savingId === dialogBooking.id}>{savingId === dialogBooking.id ? "Đang lưu..." : "Lưu thay đổi"}</button>
                </div>
              </form>
            ) : (
              <div className="admin-booking-details">
                <div><span>Khách hàng</span><strong>{dialogBooking.customerName || "—"}</strong></div>
                <div><span>Số điện thoại</span><strong>{dialogBooking.customerPhone || "—"}</strong></div>
                <div><span>Email</span><strong>{dialogBooking.customerEmail || "—"}</strong></div>
                <div><span>Tour</span><strong>{dialogBooking.tourName}</strong></div>
                <div><span>Ngày tạo đơn</span><strong>{displayDateTime(dialogBooking.bookingDate)}</strong></div>
                <div><span>Ngày khởi hành</span><strong>{displayDate(dialogBooking.travelDate)}</strong></div>
                <div><span>Số khách</span><strong>{dialogBooking.participantCount}</strong></div>
                <div><span>Tổng tiền</span><strong>{MONEY.format(Number(dialogBooking.totalPrice) || 0)}</strong></div>
                <div><span>Thanh toán</span><strong>{paymentMethodLabel(dialogPayment?.paymentMethod)} · {dialogPayment?.paymentStatus ?? "Chưa ghi nhận"}</strong></div>
                <div><span>Trạng thái đơn</span><strong>{dialogBooking.status}</strong></div>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => requestPrint(dialogBooking)}>In đơn</button>
                  <button className="admin-secondary-button" type="button" onClick={() => openEdit(dialogBooking)}>Chỉnh sửa</button>
                  <button className="admin-primary-button" type="button" onClick={() => setDialog(null)}>Đóng</button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {activePrintBooking && (
        <section className="admin-booking-print-sheet" aria-label="Phiếu thông tin đơn đặt">
          <h1>TravelTour — Phiếu đơn đặt tour</h1>
          <h2>{activePrintBooking.bookingCode || `#${activePrintBooking.id}`}</h2>
          <p>Ngày in: {displayDateTime(new Date().toISOString())}</p>
          <dl>
            <dt>Khách hàng</dt><dd>{activePrintBooking.customerName}</dd>
            <dt>Số điện thoại</dt><dd>{activePrintBooking.customerPhone}</dd>
            <dt>Email</dt><dd>{activePrintBooking.customerEmail}</dd>
            <dt>Tour</dt><dd>{activePrintBooking.tourName}</dd>
            <dt>Ngày khởi hành</dt><dd>{displayDate(activePrintBooking.travelDate)}</dd>
            <dt>Số khách</dt><dd>{activePrintBooking.participantCount}</dd>
            <dt>Tổng tiền</dt><dd>{MONEY.format(Number(activePrintBooking.totalPrice) || 0)}</dd>
            <dt>Trạng thái</dt><dd>{STATUS_LABELS[getBookingStatusKey(activePrintBooking)]}</dd>
          </dl>
        </section>
      )}
    </div>
  );
}
