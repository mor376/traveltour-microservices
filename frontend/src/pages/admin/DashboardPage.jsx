import { Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { bookingService } from "../../services/bookingService.js";
import { customerService } from "../../services/customerService.js";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";
const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0
});
const EMPTY_FORM = {
  name: "",
  destination: "",
  categoryId: "",
  destinationId: "",
  description: "",
  durationDays: "1",
  price: "0",
  availableSeats: "1",
  startDate: "",
  endDate: "",
  status: "ACTIVE",
  province: "",
  country: "Vietnam"
};
const PAGE_INFO = {
  dashboard: {
    title: "Tổng quan",
    description: "Theo dõi nhanh hoạt động TravelTour."
  },
  tours: {
    title: "Quản lý tour",
    description: "Tạo, cập nhật và quản lý các tour du lịch."
  },
  categories: {
    title: "Danh mục",
    description: "Quản lý các nhóm tour trong hệ thống."
  },
  destinations: {
    title: "Điểm đến",
    description: "Quản lý địa điểm và tỉnh thành."
  },
  bookings: {
    title: "Đơn đặt tour",
    description: "Theo dõi booking và cập nhật trạng thái đặt tour."
  }
};
function resolvePage(pathname) {
  const segment = pathname.split("/")[2];
  if (segment === "tours" || segment === "categories" || segment === "destinations" || segment === "bookings") {
    return segment;
  }
  return "dashboard";
}
function messageOf(error) {
  return error instanceof Error ? error.message : "Có lỗi xảy ra. Vui lòng thử lại.";
}
function displayDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}
function matchesSearch(record, query) {
  return !query || Object.values(record).some(value => String(value ?? "").toLocaleLowerCase("vi").includes(query));
}
function isBookingStatus(value) {
  return value === "PENDING" || value === "CONFIRMED" || value === "CANCELLED";
}
const EMPTY_TOUR_FORM = {
  ...EMPTY_FORM
};
const EMPTY_CATEGORY_FORM = {
  ...EMPTY_FORM,
  status: true
};
const EMPTY_DESTINATION_FORM = {
  ...EMPTY_FORM
};
export default function DashboardPage() {
  const {
    pathname
  } = useLocation();
  const page = resolvePage(pathname);
  const pageInfo = PAGE_INFO[page];
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("ALL");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [savingBookingId, setSavingBookingId] = useState(null);
  async function reloadData() {
    const [tourRows, categoryRows, destinationRows, bookingRows, customerRows, reviewRows] = await Promise.all([tourService.getAll(), tourService.getCategories(), tourService.getDestinations(), bookingService.getAll(), customerService.getAll(), reviewService.getAll()]);
    setTours(tourRows);
    setCategories(categoryRows);
    setDestinations(destinationRows);
    setBookings(bookingRows);
    setCustomers(customerRows);
    setReviews(reviewRows);
  }
  useEffect(() => {
    setLoading(true);
    reloadData().catch(cause => setError(messageOf(cause))).finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    setSearch("");
    setBookingFilter("ALL");
  }, [page]);
  const tourById = useMemo(() => new Map(tours.map(tour => [tour.id, tour])), [tours]);
  const categoryById = useMemo(() => new Map(categories.map(category => [category.id, category])), [categories]);
  const destinationById = useMemo(() => new Map(destinations.map(destination => [destination.id, destination])), [destinations]);
  const query = search.trim().toLocaleLowerCase("vi");
  const filteredTours = useMemo(() => tours.filter(tour => matchesSearch(tour, query)), [tours, query]);
  const filteredCategories = useMemo(() => categories.filter(category => matchesSearch(category, query)), [categories, query]);
  const filteredDestinations = useMemo(() => destinations.filter(destination => matchesSearch(destination, query)), [destinations, query]);
  const filteredBookings = useMemo(() => bookings.filter(booking => {
    if (bookingFilter !== "ALL" && booking.status !== bookingFilter) return false;
    const tour = tourById.get(booking.tourId);
    return matchesSearch(booking, query) || Boolean(tour?.name.toLocaleLowerCase("vi").includes(query));
  }), [bookings, bookingFilter, query, tourById]);
  const filteredCount = page === "tours" ? filteredTours.length : page === "categories" ? filteredCategories.length : page === "destinations" ? filteredDestinations.length : filteredBookings.length;
  const totalCount = page === "tours" ? tours.length : page === "categories" ? categories.length : page === "destinations" ? destinations.length : bookings.length;
  const canCreate = page === "tours" || page === "categories" || page === "destinations";
  function refresh() {
    setLoading(true);
    setError("");
    reloadData().catch(cause => setError(messageOf(cause))).finally(() => setLoading(false));
  }
  function openCreate() {
    if (page === "dashboard" || page === "bookings") return;
    const type = page;
    setError("");
    setNotice("");
    setEditor({
      type,
      record: null
    });
    setForm(page === "tours" ? {
      ...EMPTY_TOUR_FORM
    } : page === "categories" ? {
      ...EMPTY_CATEGORY_FORM
    } : {
      ...EMPTY_DESTINATION_FORM
    });
  }
  function openEdit(type, record) {
    setError("");
    setNotice("");
    setEditor({
      type,
      record
    });
    if ("durationDays" in record) {
      setForm({
        ...EMPTY_TOUR_FORM,
        ...record,
        categoryId: record.categoryId === null ? "" : String(record.categoryId),
        destinationId: record.destinationId === null ? "" : String(record.destinationId),
        description: record.description ?? "",
        durationDays: String(record.durationDays),
        price: String(record.price),
        availableSeats: String(record.availableSeats),
        startDate: record.startDate ?? "",
        endDate: record.endDate ?? ""
      });
    } else if ("province" in record) {
      setForm({
        ...EMPTY_DESTINATION_FORM,
        ...record,
        province: record.province ?? "",
        country: record.country ?? "",
        description: record.description ?? ""
      });
    } else {
      setForm({
        ...EMPTY_CATEGORY_FORM,
        ...record,
        description: record.description ?? "",
        status: record.status ?? true
      });
    }
  }
  async function submitForm(event) {
    event.preventDefault();
    if (!editor) return;
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const id = editor.record?.id;
      if (editor.type === "tours") {
        if (form.endDate < form.startDate) throw new Error("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.");
        const payload = {
          name: form.name.trim(),
          destination: form.destination.trim(),
          categoryId: form.categoryId ? Number(form.categoryId) : null,
          destinationId: form.destinationId ? Number(form.destinationId) : null,
          description: form.description.trim(),
          durationDays: Number(form.durationDays),
          price: Number(form.price),
          availableSeats: Number(form.availableSeats),
          startDate: form.startDate,
          endDate: form.endDate,
          status: typeof form.status === "string" ? form.status : "ACTIVE"
        };
        if (id !== undefined) await tourService.update(id, payload);else await tourService.create(payload);
      } else if (editor.type === "categories") {
        const payload = {
          name: form.name.trim(),
          description: form.description.trim(),
          status: Boolean(form.status)
        };
        if (id !== undefined) await tourService.updateCategory(id, payload);else await tourService.createCategory(payload);
      } else {
        const payload = {
          name: form.name.trim(),
          province: form.province.trim(),
          country: form.country.trim(),
          description: form.description.trim()
        };
        if (id !== undefined) await tourService.updateDestination(id, payload);else await tourService.createDestination(payload);
      }
      const label = editor.type === "tours" ? "tour" : editor.type === "categories" ? "danh mục" : "điểm đến";
      setNotice(`${id === undefined ? "Đã tạo" : "Đã cập nhật"} ${label}.`);
      setEditor(null);
      await reloadData();
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }
  async function deleteRecord(type, record) {
    const label = type === "tours" ? "tour" : type === "categories" ? "danh mục" : "điểm đến";
    if (!window.confirm(`Bạn có chắc muốn xóa ${label} "${record.name}"?`)) return;
    setError("");
    setNotice("");
    try {
      if (type === "tours") await tourService.delete(record.id);else if (type === "categories") await tourService.deleteCategory(record.id);else await tourService.deleteDestination(record.id);
      setNotice(`Đã xóa ${label}.`);
      await reloadData();
    } catch (cause) {
      setError(messageOf(cause));
    }
  }
  async function changeBookingStatus(booking, status) {
    if (booking.status === status) return;
    setError("");
    setNotice("");
    setSavingBookingId(booking.id);
    try {
      const request = {
        customerName: booking.customerName,
        customerEmail: booking.customerEmail,
        customerPhone: booking.customerPhone,
        travelDate: booking.travelDate,
        status
      };
      const updated = await bookingService.update(booking.id, request);
      setBookings(current => current.map(item => item.id === updated.id ? updated : item));
      setNotice(`Đã cập nhật trạng thái đơn ${booking.bookingCode || `#${booking.id}`} thành ${updated.status}.`);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSavingBookingId(null);
    }
  }
  async function removeBooking(booking) {
    if (!window.confirm(`Xóa đơn ${booking.bookingCode || `#${booking.id}`}? Số ghế sẽ được hoàn lại.`)) return;
    setError("");
    setNotice("");
    try {
      await bookingService.delete(booking.id);
      setBookings(current => current.filter(item => item.id !== booking.id));
      setNotice("Đã xóa đơn đặt tour và hoàn lại số ghế.");
    } catch (cause) {
      setError(messageOf(cause));
    }
  }
  return <div className="admin-content"><div className="admin-page-heading"><div><div className="admin-eyebrow">TRAVELTOUR MANAGEMENT</div><h1>{pageInfo.title}</h1><p>{pageInfo.description}</p></div><button className="admin-refresh" type="button" onClick={refresh} aria-label="Tải lại dữ liệu">↻ <span>Làm mới</span></button></div>{(error || notice) && <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}><span>{error || notice}</span><button type="button" onClick={() => {
        setError("");
        setNotice("");
      }} aria-label="Đóng thông báo">×</button></div>}{page === "dashboard" ? <DashboardOverview tours={tours} categories={categories} destinations={destinations} bookings={bookings} customers={customers} reviews={reviews} tourById={tourById} loading={loading} /> : <_Fragment><div className="admin-toolbar"><label className="admin-search"><span aria-hidden="true">⌕</span><input type="search" placeholder={page === "bookings" ? "Tìm mã đơn, khách hàng, tour..." : "Tìm theo tên..."} value={search} onChange={event => setSearch(event.target.value)} /></label>{page === "bookings" && <select className="admin-filter" value={bookingFilter} onChange={event => {
          const value = event.target.value;
          setBookingFilter(value === "ALL" || isBookingStatus(value) ? value : "ALL");
        }}><option value="ALL">Tất cả trạng thái</option><option value="PENDING">Chờ xử lý</option><option value="CONFIRMED">Đã xác nhận</option><option value="CANCELLED">Đã hủy</option></select>}<div className="admin-toolbar-spacer" /><span className="admin-result-count">{filteredCount} kết quả</span>{canCreate && <button className="admin-primary-button" type="button" onClick={openCreate}><span aria-hidden="true">＋</span> Thêm {page === "tours" ? "tour" : page === "categories" ? "danh mục" : "điểm đến"}</button>}</div><section className="admin-table-card"><div className="admin-table-scroll"><table className="admin-data-table">{page === "tours" && <_Fragment><thead><tr><th>MÃ TOUR</th><th>TÊN TOUR</th><th>ĐIỂM ĐẾN</th><th>DANH MỤC</th><th>GIÁ</th><th>GHẾ CÒN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>{filteredTours.map(tour => <tr key={tour.id}><td className="admin-id">#{tour.id}</td><td><strong className="admin-primary-cell">{tour.name}</strong><small>{tour.durationDays} ngày · {displayDate(tour.startDate)}</small></td><td>{tour.destination}</td><td>{tour.categoryId === null ? "—" : categoryById.get(tour.categoryId)?.name ?? "—"}</td><td className="admin-price">{money.format(tour.price)}</td><td>{tour.availableSeats}</td><td><span className={`admin-status ${tour.status === "ACTIVE" ? "status-active" : "status-muted"}`}>{tour.status === "ACTIVE" ? "Đang mở" : "Tạm ẩn"}</span></td><td><RowActions onEdit={() => openEdit("tours", tour)} onDelete={() => void deleteRecord("tours", tour)} /></td></tr>)}</tbody></_Fragment>}{page === "categories" && <_Fragment><thead><tr><th>MÃ</th><th>TÊN DANH MỤC</th><th>MÔ TẢ</th><th>SỐ TOUR</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>{filteredCategories.map(category => <tr key={category.id}><td className="admin-id">#{category.id}</td><td><strong className="admin-primary-cell">{category.name}</strong></td><td className="admin-description-cell">{category.description || "—"}</td><td>{tours.filter(tour => tour.categoryId === category.id).length}</td><td><span className={`admin-status ${category.status ? "status-active" : "status-muted"}`}>{category.status ? "Hoạt động" : "Tạm ẩn"}</span></td><td><RowActions onEdit={() => openEdit("categories", category)} onDelete={() => void deleteRecord("categories", category)} /></td></tr>)}</tbody></_Fragment>}{page === "destinations" && <_Fragment><thead><tr><th>MÃ</th><th>TÊN ĐIỂM ĐẾN</th><th>TỈNH / THÀNH</th><th>QUỐC GIA</th><th>SỐ TOUR</th><th>THAO TÁC</th></tr></thead><tbody>{filteredDestinations.map(destination => <tr key={destination.id}><td className="admin-id">#{destination.id}</td><td><strong className="admin-primary-cell">{destination.name}</strong><small>{destination.description || "—"}</small></td><td>{destination.province || "—"}</td><td>{destination.country || "—"}</td><td>{tours.filter(tour => tour.destinationId === destination.id).length}</td><td><RowActions onEdit={() => openEdit("destinations", destination)} onDelete={() => void deleteRecord("destinations", destination)} /></td></tr>)}</tbody></_Fragment>}{page === "bookings" && <_Fragment><thead><tr><th>MÃ ĐƠN</th><th>KHÁCH HÀNG</th><th>TOUR</th><th>NGÀY ĐI</th><th>SỐ KHÁCH</th><th>TỔNG TIỀN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>{filteredBookings.map(booking => <tr key={booking.id}><td className="admin-id">{booking.bookingCode || `#${booking.id}`}</td><td><strong className="admin-primary-cell">{booking.customerName}</strong><small>{booking.customerEmail}</small></td><td>{tourById.get(booking.tourId)?.name ?? `Tour #${booking.tourId}`}</td><td>{displayDate(booking.travelDate)}</td><td>{booking.participantCount}</td><td className="admin-price">{money.format(booking.totalPrice)}</td><td><select className={`admin-status-select status-${booking.status.toLowerCase()}`} value={booking.status} disabled={savingBookingId === booking.id} onChange={event => {
                      const value = event.target.value;
                      if (isBookingStatus(value)) void changeBookingStatus(booking, value);
                    }} aria-label={`Trạng thái đơn ${booking.bookingCode || booking.id}`}><option value="PENDING">Chờ xử lý</option><option value="CONFIRMED">Đã xác nhận</option><option value="CANCELLED">Đã hủy</option></select></td><td><button className="admin-icon-button is-danger" type="button" onClick={() => void removeBooking(booking)} aria-label={`Xóa đơn ${booking.id}`}>×</button></td></tr>)}</tbody></_Fragment>}{loading ? <tbody><tr><td className="admin-empty-row" colSpan={8}>Đang tải dữ liệu từ backend...</td></tr></tbody> : filteredCount === 0 ? <tbody><tr><td className="admin-empty-row" colSpan={8}>Không tìm thấy dữ liệu phù hợp.</td></tr></tbody> : null}</table></div><div className="admin-table-footer"><span>Hiển thị <strong>{filteredCount}</strong> trên <strong>{totalCount}</strong> bản ghi</span><span>Dữ liệu đồng bộ trực tiếp từ API</span></div></section></_Fragment>}{editor && <RecordEditor type={editor.type} form={form} setForm={setForm} categories={categories} destinations={destinations} saving={saving} onClose={() => setEditor(null)} onSubmit={submitForm} />}</div>;
}
function DashboardOverview({
  tours,
  categories,
  destinations,
  bookings,
  customers,
  reviews,
  tourById,
  loading
}) {
  const pending = bookings.filter(booking => booking.status === "PENDING").length;
  const confirmed = bookings.filter(booking => booking.status === "CONFIRMED").length;
  return <div className="admin-overview"><section className="admin-stat-grid"><StatCard label="TỔNG SỐ TOUR" value={tours.length} icon="◇" tint="blue" /><StatCard label="DANH MỤC" value={categories.length} icon="▤" tint="violet" /><StatCard label="ĐIỂM ĐẾN" value={destinations.length} icon="⌖" tint="orange" /><StatCard label="ĐƠN CHỜ XÁC NHẬN" value={pending} icon="▣" tint="green" /><StatCard label="KHÁCH HÀNG" value={customers.length} icon="♙" tint="blue" /><StatCard label="ĐÁNH GIÁ" value={reviews.length} icon="★" tint="orange" /></section><section className="admin-overview-grid"><div className="admin-table-card"><div className="admin-card-heading"><div><h2>Đơn đặt mới nhất</h2><p>{confirmed} đơn đã xác nhận</p></div><span className="admin-count-chip">{bookings.length} đơn</span></div><div className="admin-table-scroll"><table className="admin-data-table"><thead><tr><th>MÃ ĐƠN</th><th>KHÁCH HÀNG</th><th>TOUR</th><th>TRẠNG THÁI</th></tr></thead><tbody>{bookings.slice(0, 6).map(booking => <tr key={booking.id}><td className="admin-id">{booking.bookingCode || `#${booking.id}`}</td><td><strong className="admin-primary-cell">{booking.customerName}</strong><small>{booking.customerEmail}</small></td><td>{tourById.get(booking.tourId)?.name ?? `Tour #${booking.tourId}`}</td><td><span className={`admin-status status-${booking.status.toLowerCase()}`}>{booking.status}</span></td></tr>)}{!loading && bookings.length === 0 && <tr><td className="admin-empty-row" colSpan={4}>Chưa có đơn đặt tour.</td></tr>}{loading && <tr><td className="admin-empty-row" colSpan={4}>Đang tải dữ liệu...</td></tr>}</tbody></table></div></div><div className="admin-quick-card"><div className="admin-card-heading"><div><h2>Truy cập nhanh</h2><p>Các mục quản trị thường dùng</p></div></div><a href="/admin/tours"><span className="quick-icon tint-blue">◇</span><span><strong>Quản lý tour</strong><small>{tours.length} tour trong hệ thống</small></span><b>→</b></a><a href="/admin/categories"><span className="quick-icon tint-violet">▤</span><span><strong>Danh mục</strong><small>{categories.length} danh mục</small></span><b>→</b></a><a href="/admin/destinations"><span className="quick-icon tint-orange">⌖</span><span><strong>Điểm đến</strong><small>{destinations.length} địa điểm</small></span><b>→</b></a><a href="/admin/bookings"><span className="quick-icon tint-green">▣</span><span><strong>Đơn đặt tour</strong><small>{pending} đơn đang chờ</small></span><b>→</b></a></div></section></div>;
}
function StatCard({
  label,
  value,
  icon,
  tint
}) {
  return <article className="admin-stat-card"><span className={`admin-stat-icon tint-${tint}`} aria-hidden="true">{icon}</span><div><small>{label}</small><strong>{value.toString().padStart(2, "0")}</strong></div><span className="admin-stat-caption">Đang quản lý</span></article>;
}
function RowActions({
  onEdit,
  onDelete
}) {
  return <div className="admin-row-actions"><button className="admin-icon-button" type="button" onClick={onEdit} aria-label="Chỉnh sửa">✎</button><button className="admin-icon-button is-danger" type="button" onClick={onDelete} aria-label="Xóa">×</button></div>;
}
function RecordEditor({
  type,
  form,
  setForm,
  categories,
  destinations,
  saving,
  onClose,
  onSubmit
}) {
  const editing = form.id !== undefined;
  const title = type === "tours" ? "tour" : type === "categories" ? "danh mục" : "điểm đến";
  const update = (key, value) => {
    setForm(current => ({
      ...current,
      [key]: value
    }));
  };
  const handleBackdropMouseDown = event => {
    if (event.target === event.currentTarget && !saving) onClose();
  };
  return <div className="admin-modal-backdrop" role="presentation" onMouseDown={handleBackdropMouseDown}><form className="admin-modal" onSubmit={onSubmit}><div className="admin-modal-heading"><div><span className="admin-eyebrow">THÔNG TIN {title.toUpperCase()}</span><h2>{editing ? "Cập nhật" : "Thêm"} {title}</h2></div><button type="button" className="admin-modal-close" onClick={onClose} disabled={saving} aria-label="Đóng">×</button></div>{type === "tours" && <_Fragment><label>Tên tour<input value={form.name} maxLength={150} onChange={event => update("name", event.target.value)} required /></label><div className="admin-form-row"><label>Điểm đến hiển thị<input value={form.destination} maxLength={100} onChange={event => update("destination", event.target.value)} required /></label><label>Điểm đến chuẩn<select value={form.destinationId} onChange={event => {
              const selected = destinations.find(destination => String(destination.id) === event.target.value);
              setForm(current => ({
                ...current,
                destinationId: event.target.value,
                destination: selected?.name ?? current.destination
              }));
            }}><option value="">Chọn điểm đến (không bắt buộc)</option>{destinations.map(destination => <option value={destination.id} key={destination.id}>{destination.name}, {destination.province}</option>)}</select></label></div><div className="admin-form-row"><label>Danh mục<select value={form.categoryId} onChange={event => update("categoryId", event.target.value)}><option value="">Chọn danh mục</option>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Trạng thái<select value={String(form.status)} onChange={event => update("status", event.target.value)}><option value="ACTIVE">Đang mở</option><option value="INACTIVE">Tạm ẩn</option></select></label></div><label>Mô tả<textarea value={form.description} maxLength={2000} rows={3} onChange={event => update("description", event.target.value)} /></label><div className="admin-form-row admin-form-row-three"><label>Số ngày<input type="number" min="1" value={form.durationDays} onChange={event => update("durationDays", event.target.value)} required /></label><label>Giá (VND)<input type="number" min="0" step="1000" value={form.price} onChange={event => update("price", event.target.value)} required /></label><label>Số ghế<input type="number" min="0" value={form.availableSeats} onChange={event => update("availableSeats", event.target.value)} required /></label></div><div className="admin-form-row"><label>Ngày bắt đầu<input type="date" value={form.startDate} onChange={event => update("startDate", event.target.value)} required /></label><label>Ngày kết thúc<input type="date" min={form.startDate} value={form.endDate} onChange={event => update("endDate", event.target.value)} required /></label></div></_Fragment>}{type === "categories" && <_Fragment><label>Tên danh mục<input value={form.name} maxLength={150} onChange={event => update("name", event.target.value)} required /></label><label>Mô tả<textarea value={form.description} maxLength={2000} rows={4} onChange={event => update("description", event.target.value)} /></label><label className="admin-checkbox-label"><input type="checkbox" checked={Boolean(form.status)} onChange={event => update("status", event.target.checked)} /> Đang hoạt động</label></_Fragment>}{type === "destinations" && <_Fragment><label>Tên điểm đến<input value={form.name} maxLength={150} onChange={event => update("name", event.target.value)} required /></label><div className="admin-form-row"><label>Tỉnh / thành<input value={form.province} maxLength={100} onChange={event => update("province", event.target.value)} /></label><label>Quốc gia<input value={form.country} maxLength={100} onChange={event => update("country", event.target.value)} /></label></div><label>Mô tả<textarea value={form.description} maxLength={2000} rows={4} onChange={event => update("description", event.target.value)} /></label></_Fragment>}<div className="admin-modal-actions"><button className="admin-secondary-button" type="button" onClick={onClose} disabled={saving}>Hủy</button><button className="admin-primary-button" type="submit" disabled={saving}>{saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo mới"}</button></div></form></div>;
}
