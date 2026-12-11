import { Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { bookingService } from "../../services/bookingService.js";
import { customerService } from "../../services/customerService.js";
import { reviewService } from "../../services/reviewService.js";
import { tourService } from "../../services/tourService.js";
import CategoryManagementPanel from "./CategoryManagementPanel.jsx";
import DestinationManagementPanel from "./DestinationManagementPanel.jsx";
import TourManagementPanel from "./TourManagementPanel.jsx";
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
  itinerary: "",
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
  status: true,
  icon: "island"
};
const EMPTY_DESTINATION_FORM = {
  ...EMPTY_FORM
};
export default function DashboardPage() {
  const {
    pathname
  } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = resolvePage(pathname);
  const pageInfo = PAGE_INFO[page];
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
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
    setSearch(page === "tours" ? searchParams.get("search") ?? "" : "");
    setBookingFilter("ALL");
  }, [page, searchParams]);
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
    return reloadData().catch(cause => setError(messageOf(cause))).finally(() => setLoading(false));
  }
  function openCreate(type = page) {
    if (type !== "tours" && type !== "categories" && type !== "destinations") return;
    setError("");
    setNotice("");
    setEditor({
      type,
      record: null
    });
    setForm(type === "tours" ? {
      ...EMPTY_TOUR_FORM
    } : type === "categories" ? {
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
  useEffect(() => {
    if (page !== "tours") return;
    if (searchParams.get("create") === "1") {
      openCreate("tours");
      setSearchParams(current => {
        current.delete("create");
        return current;
      }, { replace: true });
      return;
    }

    const editId = Number(searchParams.get("edit"));
    const tourToEdit = tours.find(tour => tour.id === editId);
    if (tourToEdit) {
      openEdit("tours", tourToEdit);
      setSearchParams(current => {
        current.delete("edit");
        return current;
      }, { replace: true });
    }
  }, [page, searchParams, setSearchParams, tours]);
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
          itinerary: form.itinerary.trim(),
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
          status: Boolean(form.status),
          icon: form.icon ?? null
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
    const relatedTourCount = type === "destinations"
      ? tours.filter(tour => String(tour.destinationId) === String(record.id)).length
      : 0;
    const warning = relatedTourCount
      ? ` Điểm đến này đang được ${relatedTourCount} tour tham chiếu.`
      : "";
    if (!window.confirm(`Bạn có chắc muốn xóa ${label} "${record.name}"?${warning}`)) return;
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
  if (page === "tours") {
    return (
      <div className="admin-content admin-tour-content">
        {(error || notice) && (
          <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
            <span>{error || notice}</span>
            <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
          </div>
        )}
        <TourManagementPanel
          tours={filteredTours}
          allTours={tours}
          categories={categories}
          destinations={destinations}
          search={search}
          setSearch={setSearch}
          loading={loading}
          onRefresh={refresh}
          onCreate={() => openCreate("tours")}
          onEdit={(tour) => openEdit("tours", tour)}
          onDelete={(tour) => void deleteRecord("tours", tour)}
        />
        {editor && (
          <RecordEditor
            type={editor.type}
            form={form}
            setForm={setForm}
            categories={categories}
            destinations={destinations}
            saving={saving}
            onClose={() => setEditor(null)}
            onSubmit={submitForm}
          />
        )}
      </div>
    );
  }
  if (page === "categories") {
    return (
      <div className="admin-content admin-category-content">
        {(error || notice) && (
          <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
            <span>{error || notice}</span>
            <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
          </div>
        )}
        <CategoryManagementPanel
          categories={filteredCategories}
          allCategories={categories}
          tours={tours}
          search={search}
          setSearch={setSearch}
          loading={loading}
          onRefresh={refresh}
          onReload={reloadData}
        />
      </div>
    );
  }
  if (page === "destinations") {
    return (
      <div className="admin-content admin-destination-page">
        {(error || notice) && (
          <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
            <span>{error || notice}</span>
            <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
          </div>
        )}
        <DestinationManagementPanel
          destinations={filteredDestinations}
          allDestinations={destinations}
          tours={tours}
          search={search}
          setSearch={setSearch}
          loading={loading}
          onRefresh={refresh}
          onCreate={() => openCreate("destinations")}
          onEdit={(destination) => openEdit("destinations", destination)}
          onDelete={(destination) => void deleteRecord("destinations", destination)}
        />
        {editor && (
          <RecordEditor
            type={editor.type}
            form={form}
            setForm={setForm}
            categories={categories}
            destinations={destinations}
            saving={saving}
            onClose={() => setEditor(null)}
            onSubmit={submitForm}
          />
        )}
      </div>
    );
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
  const confirmedRevenue = bookings
    .filter(booking => booking.status === "CONFIRMED")
    .reduce((total, booking) => total + (Number(booking.totalPrice) || 0), 0);
  const activeTours = tours.filter(tour => tour.status === "ACTIVE");
  const [tourActionError, setTourActionError] = useState("");
  const [deletingTourId, setDeletingTourId] = useState(null);
  const bookingsPerTour = useMemo(() => {
    const counts = new Map();
    bookings.forEach(booking => {
      if (booking.status === "CANCELLED" || booking.tourId == null) return;
      const tourId = String(booking.tourId);
      counts.set(tourId, (counts.get(tourId) || 0) + 1);
    });
    return counts;
  }, [bookings]);
  const monthlyData = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 6 + index, 1);
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: new Intl.DateTimeFormat("vi-VN", { month: "short" }).format(date),
        orders: 0,
        revenue: 0
      };
    });
    const monthIndex = new Map(months.map((month, index) => [month.key, index]));

    bookings.forEach(booking => {
      const date = new Date(booking.bookingDate || "");
      if (Number.isNaN(date.getTime())) return;
      const index = monthIndex.get(`${date.getFullYear()}-${date.getMonth()}`);
      if (index === undefined) return;
      if (booking.status !== "CANCELLED") months[index].orders += 1;
      if (booking.status === "CONFIRMED") {
        months[index].revenue += Number(booking.totalPrice) || 0;
      }
    });
    return months;
  }, [bookings]);
  const recentBookings = [...bookings]
    .sort((left, right) => {
      const leftDate = Date.parse(left.bookingDate || "") || Number(left.id) || 0;
      const rightDate = Date.parse(right.bookingDate || "") || Number(right.id) || 0;
      return rightDate - leftDate;
    })
    .slice(0, 4);
  const featuredTours = [...activeTours]
    .sort((left, right) => {
      const bookingDifference = (bookingsPerTour.get(String(right.id)) || 0) - (bookingsPerTour.get(String(left.id)) || 0);
      if (bookingDifference) return bookingDifference;
      const startDateDifference = Date.parse(left.startDate || "") - Date.parse(right.startDate || "");
      return Number.isNaN(startDateDifference) ? Number(left.id) - Number(right.id) : startDateDifference;
    })
    .slice(0, 5);
  const maxRevenue = Math.max(1, ...monthlyData.map(month => month.revenue));
  const maxOrders = Math.max(1, ...monthlyData.map(month => month.orders));
  const chartPoints = key => monthlyData.map((month, index) => {
    const x = 44 + index * 64;
    const max = key === "revenue" ? maxRevenue : maxOrders;
    const y = 182 - month[key] / max * 132;
    return { x, y };
  });
  const smoothPath = points => points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x},${point.y.toFixed(1)}`;
    const previous = points[index - 1];
    const controlOneX = previous.x + (point.x - previous.x) / 3;
    const controlTwoX = point.x - (point.x - previous.x) / 3;
    return `${path} C ${controlOneX},${previous.y.toFixed(1)} ${controlTwoX},${point.y.toFixed(1)} ${point.x},${point.y.toFixed(1)}`;
  }, "");
  const revenuePoints = chartPoints("revenue");
  const orderPoints = chartPoints("orders");
  const revenuePath = smoothPath(revenuePoints);
  const orderPath = smoothPath(orderPoints);
  const revenueAreaPath = `${revenuePath} L ${revenuePoints[revenuePoints.length - 1].x},182 L ${revenuePoints[0].x},182 Z`;
  const orderAreaPath = `${orderPath} L ${orderPoints[orderPoints.length - 1].x},182 L ${orderPoints[0].x},182 Z`;
  const compactMoney = value => `${new Intl.NumberFormat("vi-VN", { notation: "compact", maximumFractionDigits: 1 }).format(value)} ₫`;

  async function removeTour(tour) {
    if (!window.confirm(`Bạn có chắc muốn xóa tour "${tour.name}"?`)) return;
    setTourActionError("");
    setDeletingTourId(tour.id);
    try {
      await tourService.delete(tour.id);
      window.location.reload();
    } catch (cause) {
      setTourActionError(messageOf(cause));
      setDeletingTourId(null);
    }
  }

  return (
    <div className="admin-overview">
      <section className="admin-stat-grid" id="admin-dashboard-stats" aria-label="Thống kê tổng quan">
        <StatCard label="TỔNG ĐƠN ĐẶT" value={bookings.length.toLocaleString("vi-VN")} note={`${pending} đơn chờ xử lý`} icon="↗" tone="sand" />
        <StatCard label="TỔNG SỐ TOUR" value={`${tours.length} tour`} note={`${activeTours.length} tour đang mở`} icon="◇" tone="ink" />
        <StatCard label="DOANH THU XÁC NHẬN" value={compactMoney(confirmedRevenue)} note={`${confirmed} đơn đã xác nhận`} icon="₫" tone="ink" />
        <StatCard label="ĐIỂM ĐẾN" value={destinations.length.toLocaleString("vi-VN")} note={`${categories.length} danh mục tour`} icon="⌖" tone="ink" />
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-dashboard-panel admin-revenue-panel">
          <div className="admin-dashboard-panel-heading">
            <div>
              <h2>Doanh thu theo tháng</h2>
              <p>Đơn đã xác nhận trong 7 tháng gần nhất</p>
            </div>
            <strong>{money.format(confirmedRevenue)}</strong>
          </div>
          <div className="admin-chart-legend">
            <span><i className="legend-revenue" /> Doanh thu xác nhận</span>
            <span><i className="legend-orders" /> Đơn đặt (không tính đơn hủy)</span>
          </div>
          <div className="admin-chart-wrap">
            <svg className="admin-revenue-chart" viewBox="0 0 500 230" role="img" aria-label="Biểu đồ doanh thu và số đơn đặt theo tháng">
              <defs>
                <linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#e9a62f" stopOpacity=".4" />
                  <stop offset="100%" stopColor="#e9a62f" stopOpacity=".03" />
                </linearGradient>
                <linearGradient id="orders-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#378f88" stopOpacity=".22" />
                  <stop offset="100%" stopColor="#378f88" stopOpacity=".02" />
                </linearGradient>
              </defs>
              {[50, 83, 116, 149, 182].map((y, index) => (
                <g key={y}>
                  <line x1="40" x2="450" y1={y} y2={y} className="admin-chart-gridline" />
                  <text x="4" y={y + 3} className="admin-chart-axis">{compactMoney(maxRevenue * (4 - index) / 4)}</text>
                  <text x="458" y={y + 3} className="admin-chart-axis">{Math.round(maxOrders * (4 - index) / 4)}</text>
                </g>
              ))}
              <path d={revenueAreaPath} fill="url(#revenue-fill)" />
              <path d={orderAreaPath} fill="url(#orders-fill)" />
              <path d={revenuePath} className="admin-chart-revenue-line" />
              <path d={orderPath} className="admin-chart-orders-line" />
              {revenuePoints.map((point, index) => (
                <circle key={`revenue-${index}`} cx={point.x} cy={point.y} r="3" className="admin-chart-revenue-dot">
                  <title>{monthlyData[index].label}: {money.format(monthlyData[index].revenue)} doanh thu</title>
                </circle>
              ))}
              {orderPoints.map((point, index) => (
                <circle key={`orders-${index}`} cx={point.x} cy={point.y} r="3" className="admin-chart-orders-dot">
                  <title>{monthlyData[index].label}: {monthlyData[index].orders} đơn đặt</title>
                </circle>
              ))}
              {monthlyData.map((month, index) => <text key={month.key} x={revenuePoints[index].x} y="216" textAnchor="middle" className="admin-chart-month">{month.label}</text>)}
            </svg>
          </div>
        </article>

        <article className="admin-dashboard-panel admin-recent-panel">
          <div className="admin-dashboard-panel-heading">
            <div>
              <h2>Đơn đặt mới nhất</h2>
              <p>{bookings.length.toLocaleString("vi-VN")} đơn trong hệ thống</p>
            </div>
            <Link to="/admin/bookings" className="admin-dashboard-text-link">Tất cả <span aria-hidden="true">→</span></Link>
          </div>
          <div className="admin-recent-bookings">
            {recentBookings.map(booking => {
              const customer = booking.customerName || "Khách hàng";
              const statusLabel = booking.status === "CONFIRMED" ? "Đã xác nhận" : booking.status === "CANCELLED" ? "Đã hủy" : "Chờ xử lý";
              return (
                <div className="admin-recent-booking" key={booking.id}>
                  <span className="admin-customer-avatar" aria-hidden="true">{customer.trim().slice(0, 1).toLocaleUpperCase("vi")}</span>
                  <div className="admin-recent-customer">
                    <strong>{customer}</strong>
                    <small>{tourById.get(booking.tourId)?.name || `Tour #${booking.tourId}`}</small>
                  </div>
                  <time>{displayDate(booking.bookingDate || booking.travelDate)}</time>
                  <strong className="admin-recent-price">{money.format(booking.totalPrice)}</strong>
                  <span className={`admin-status status-${String(booking.status || "PENDING").toLowerCase()}`}>{statusLabel}</span>
                </div>
              );
            })}
            {!loading && recentBookings.length === 0 && <div className="admin-dashboard-empty">Chưa có đơn đặt tour.</div>}
            {loading && <div className="admin-dashboard-empty">Đang tải đơn đặt tour...</div>}
          </div>
        </article>
      </section>

      <section className="admin-dashboard-panel admin-featured-tours">
        <div className="admin-dashboard-panel-heading">
          <div>
            <h2>Danh sách tour nổi bật</h2>
            <p>{activeTours.length.toLocaleString("vi-VN")} tour đang mở bán · xếp theo lượt đặt</p>
          </div>
          <div className="admin-dashboard-table-actions">
            <span className="admin-dashboard-table-total">{featuredTours.length}/{activeTours.length} tour</span>
            <span className="admin-icon-button" title="Bộ lọc sẽ hoàn thiện sau" aria-label="Bộ lọc">⌕</span>
            <button
              className="admin-icon-button"
              type="button"
              title="Tải dữ liệu mới nhất từ backend"
              aria-label="Đồng bộ lại dữ liệu"
              onClick={() => window.location.reload()}
            >↻</button>
            <Link to="/admin/tours?create=1" className="admin-dashboard-add-button" aria-label="Thêm tour">＋</Link>
            <Link to="/admin/tours" className="admin-dashboard-text-link">Tất cả →</Link>
          </div>
        </div>
        {tourActionError && <p className="admin-dashboard-action-error" role="alert">{tourActionError}</p>}
        <div className="admin-table-scroll">
          <table className="admin-data-table admin-dashboard-tour-table">
            <thead><tr><th>MÃ TOUR</th><th>TÊN TOUR</th><th>ĐIỂM ĐẾN</th><th>GIÁ</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead>
            <tbody>
              {featuredTours.map(tour => (
                <tr key={tour.id}>
                  <td className="admin-id">TR-{String(tour.id).padStart(4, "0")}</td>
                  <td><strong className="admin-primary-cell">{tour.name}</strong><small>{tour.durationDays} ngày · {displayDate(tour.startDate)} · {bookingsPerTour.get(String(tour.id)) || 0} lượt đặt</small></td>
                  <td>{tour.destination}</td>
                  <td className="admin-price">{money.format(tour.price)}</td>
                  <td><span className="admin-status status-active">Hoạt động</span></td>
                  <td>
                    <div className="admin-row-actions admin-dashboard-row-actions">
                      <Link className="admin-icon-button" to={`/tours/${tour.id}`} aria-label={`Xem tour ${tour.name}`}>◉</Link>
                      <Link className="admin-icon-button" to={`/admin/tours?edit=${tour.id}`} aria-label={`Sửa tour ${tour.name}`}>✎</Link>
                      <button
                        className="admin-icon-button is-danger"
                        type="button"
                        aria-label={`Xóa tour ${tour.name}`}
                        disabled={deletingTourId === tour.id}
                        onClick={() => void removeTour(tour)}
                      >×</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && featuredTours.length === 0 && <tr><td className="admin-empty-row" colSpan={6}>Chưa có tour đang mở.</td></tr>}
              {loading && <tr><td className="admin-empty-row" colSpan={6}>Đang tải tour...</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
function StatCard({
  label,
  value,
  note,
  icon,
  tone
}) {
  return (
    <article className={`admin-stat-card admin-stat-${tone}`}>
      <div className="admin-stat-copy">
        <small>{label}</small>
        <strong>{value}</strong>
        <span className="admin-stat-caption">{note}</span>
      </div>
      <span className="admin-stat-icon" aria-hidden="true">{icon}</span>
    </article>
  );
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
            }}><option value="">Chọn điểm đến (không bắt buộc)</option>{destinations.map(destination => <option value={destination.id} key={destination.id}>{destination.name}, {destination.province}</option>)}</select></label></div><div className="admin-form-row"><label>Danh mục<select value={form.categoryId} onChange={event => update("categoryId", event.target.value)}><option value="">Chọn danh mục</option>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Trạng thái<select value={String(form.status)} onChange={event => update("status", event.target.value)}><option value="ACTIVE">Đang mở</option><option value="INACTIVE">Tạm ẩn</option></select></label></div><label>Mô tả<textarea value={form.description} maxLength={2000} rows={3} onChange={event => update("description", event.target.value)} /></label><label>Lịch trình theo ngày<textarea value={form.itinerary} maxLength={10000} rows={6} placeholder="Ngày 1: ..." onChange={event => update("itinerary", event.target.value)} /></label><div className="admin-form-row admin-form-row-three"><label>Số ngày<input type="number" min="1" value={form.durationDays} onChange={event => update("durationDays", event.target.value)} required /></label><label>Giá (VND)<input type="number" min="0" step="1000" value={form.price} onChange={event => update("price", event.target.value)} required /></label><label>Số ghế<input type="number" min="0" value={form.availableSeats} onChange={event => update("availableSeats", event.target.value)} required /></label></div><div className="admin-form-row"><label>Ngày bắt đầu<input type="date" value={form.startDate} onChange={event => update("startDate", event.target.value)} required /></label><label>Ngày kết thúc<input type="date" min={form.startDate} value={form.endDate} onChange={event => update("endDate", event.target.value)} required /></label></div></_Fragment>}{type === "categories" && <_Fragment><label>Tên danh mục<input value={form.name} maxLength={150} onChange={event => update("name", event.target.value)} required /></label><label>Mô tả<textarea value={form.description} maxLength={2000} rows={4} onChange={event => update("description", event.target.value)} /></label><label className="admin-checkbox-label"><input type="checkbox" checked={Boolean(form.status)} onChange={event => update("status", event.target.checked)} /> Đang hoạt động</label></_Fragment>}{type === "destinations" && <_Fragment><label>Tên điểm đến<input value={form.name} maxLength={150} onChange={event => update("name", event.target.value)} required /></label><div className="admin-form-row"><label>Tỉnh / thành<input value={form.province} maxLength={100} onChange={event => update("province", event.target.value)} /></label><label>Quốc gia<input value={form.country} maxLength={100} onChange={event => update("country", event.target.value)} /></label></div><label>Mô tả<textarea value={form.description} maxLength={2000} rows={4} onChange={event => update("description", event.target.value)} /></label></_Fragment>}<div className="admin-modal-actions"><button className="admin-secondary-button" type="button" onClick={onClose} disabled={saving}>Hủy</button><button className="admin-primary-button" type="submit" disabled={saving}>{saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo mới"}</button></div></form></div>;
}
