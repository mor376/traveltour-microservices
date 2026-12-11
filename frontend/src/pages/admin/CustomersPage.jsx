import { useEffect, useMemo, useState } from "react";
import { bookingService } from "../../services/bookingService.js";
import { customerService } from "../../services/customerService.js";
import { buildCustomerRows, filterCustomers, getCustomerCode } from "./customerManagement.js";

const PAGE_SIZE = 7;
const MONEY = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });
const EMPTY_FORM = { fullName: "", email: "", phone: "" };

const TABS = [
  { id: "all", label: "Tất cả khách hàng" },
  { id: "active", label: "Có đơn đang hoạt động" },
  { id: "with-bookings", label: "Có lịch sử đặt" },
  { id: "without-bookings", label: "Chưa đặt tour" }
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

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

async function loadCustomerData() {
  await bookingService.syncCustomers();
  const [customers, bookings] = await Promise.all([
    customerService.getAll(),
    bookingService.getAll()
  ]);
  return buildCustomerRows(customers, bookings);
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadCustomerData()
      .then((rows) => { if (active) setCustomers(rows); })
      .catch((cause) => { if (active) setError(messageOf(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredCustomers = useMemo(() => filterCustomers(customers, {
    search,
    tab: activeTab,
    sortBy
  }), [customers, search, activeTab, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));
  const visibleCustomers = filteredCustomers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstItem = filteredCustomers.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min(page * PAGE_SIZE, filteredCustomers.length);
  const counts = {
    all: customers.length,
    active: customers.filter((customer) => customer.activeBookingCount > 0).length,
    "with-bookings": customers.filter((customer) => customer.bookingCount > 0).length,
    "without-bookings": customers.filter((customer) => customer.bookingCount === 0).length
  };

  useEffect(() => {
    setPage(1);
  }, [search, activeTab, sortBy]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  async function refreshCustomers() {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      setCustomers(await loadCustomerData());
      setNotice("Đã làm mới danh sách khách hàng.");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setDialog({ mode: "create", customer: null });
    setForm({ ...EMPTY_FORM });
    setError("");
    setNotice("");
  }

  function openEdit(customer) {
    setDialog({ mode: "edit", customer });
    setForm({
      fullName: customer.fullName ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? ""
    });
    setError("");
    setNotice("");
  }

  function openDetails(customer) {
    setDialog({ mode: "details", customer });
    setForm({ ...EMPTY_FORM });
  }

  async function saveCustomer(event) {
    event.preventDefault();
    if (!dialog) return;
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim()
    };
    try {
      if (dialog.mode === "create") {
        await customerService.create(payload);
        setNotice("Đã thêm khách hàng.");
      } else {
        const updated = await customerService.update(dialog.customer.id, payload);
        await bookingService.syncCustomerProfile(updated);
        setNotice("Đã cập nhật khách hàng.");
      }
      setDialog(null);
      setCustomers(await loadCustomerData());
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(customer) {
    if (customer.bookingCount > 0) {
      setError(`Không thể xóa khách hàng này vì đang liên kết với ${customer.bookingCount} đơn đặt.`);
      setNotice("");
      return;
    }
    if (!window.confirm(`Xóa khách hàng "${customer.fullName}"? Dữ liệu booking sẽ không bị xóa.`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await customerService.delete(customer.id);
      setCustomers((current) => current.filter((item) => item.id !== customer.id));
      setNotice("Đã xóa khách hàng.");
      setDialog(null);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    try {
      const headers = ["Mã khách hàng", "Họ tên", "Email", "Số điện thoại", "Số đơn", "Tổng chi tiêu", "Đơn gần nhất"];
      const rows = filteredCustomers.map((customer) => [
        getCustomerCode(customer),
        customer.fullName,
        customer.email,
        customer.phone,
        customer.bookingCount,
        customer.totalSpent,
        customer.lastBookingDate
      ]);
      const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
      const objectUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `travel-tour-customers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setNotice(`Đã xuất ${filteredCustomers.length} khách hàng ra tệp CSV.`);
      setError("");
    } catch (cause) {
      setError(`Không thể xuất danh sách: ${messageOf(cause)}`);
    }
  }

  const dialogCustomer = dialog?.customer;

  return (
    <div className="admin-content admin-customer-page">
      <header className="admin-customer-heading">
        <div>
          <div className="admin-eyebrow">CUSTOMER SERVICE</div>
          <h1>Quản lý Khách Hàng</h1>
          <p>Quản trị <span>/</span> Khách hàng</p>
        </div>
        <label className="admin-search admin-customer-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm kiếm theo tên, email, số điện thoại..."
            aria-label="Tìm kiếm khách hàng"
          />
        </label>
        <button className="admin-primary-button" type="button" onClick={openCreate}>
          <span aria-hidden="true">＋</span> Thêm khách hàng
        </button>
        <button className="admin-secondary-button" type="button" onClick={exportCsv} disabled={loading}>
          <span aria-hidden="true">↓</span> Xuất Excel
        </button>
        <button className="admin-secondary-button admin-customer-refresh" type="button" onClick={() => void refreshCustomers()} disabled={loading} aria-label="Làm mới khách hàng">↻</button>
      </header>

      {(error || notice) && (
        <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
          <span>{error || notice}</span>
          <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
        </div>
      )}

      <nav className="admin-customer-tabs" aria-label="Lọc khách hàng">
        {TABS.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={activeTab === tab.id ? "is-active" : ""}
            onClick={() => setActiveTab(tab.id)}
          >{tab.label} ({counts[tab.id].toLocaleString("vi-VN")})</button>
        ))}
      </nav>

      <div className="admin-customer-toolbar">
        <label>
          <span>Hạng thành viên:</span>
          <select disabled aria-label="Hạng thành viên chưa có trong API">
            <option>Tất cả</option>
          </select>
        </label>
        <label>
          <span>Trạng thái:</span>
          <select disabled aria-label="Trạng thái khách hàng chưa có trong API">
            <option>Tất cả</option>
          </select>
        </label>
        <label>
          <span>Sắp xếp:</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sắp xếp khách hàng">
            <option value="name">Tên A-Z</option>
            <option value="recent">Đơn gần nhất</option>
            <option value="spent-desc">Tổng chi tiêu cao nhất</option>
            <option value="bookings-desc">Số đơn nhiều nhất</option>
          </select>
        </label>
        <span className="admin-toolbar-spacer" />
        <span className="admin-result-count">{filteredCustomers.length} khách hàng</span>
      </div>

      <section className="admin-customer-table-card" aria-label="Danh sách khách hàng">
        <div className="admin-customer-table-scroll">
          <table className="admin-customer-table">
            <thead>
              <tr>
                <th>Mã KH</th>
                <th>Khách hàng</th>
                <th>Email / Số điện thoại</th>
                <th>Địa chỉ</th>
                <th>Số đơn</th>
                <th>Tổng chi tiêu</th>
                <th>Đơn gần nhất</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td className="admin-customer-code">{getCustomerCode(customer)}</td>
                  <td>
                    <div className="admin-customer-name">
                      <span aria-hidden="true">{customer.fullName.split(/\s+/).filter(Boolean).slice(-1)[0]?.charAt(0)?.toUpperCase() ?? "K"}</span>
                      <strong>{customer.fullName}</strong>
                    </div>
                  </td>
                  <td>
                    <strong className="admin-customer-contact">{customer.email}</strong>
                    <small>{customer.phone}</small>
                  </td>
                  <td>{customer.addresses?.length ?? 0} địa chỉ</td>
                  <td>{customer.bookingCount} đơn</td>
                  <td className="admin-customer-spent">{MONEY.format(customer.totalSpent)}</td>
                  <td>{displayDate(customer.lastBookingDate)}</td>
                  <td>
                    <div className="admin-customer-actions">
                      <button type="button" onClick={() => openDetails(customer)} aria-label={`Xem ${customer.fullName}`} title="Xem chi tiết">◎</button>
                      <button type="button" onClick={() => openEdit(customer)} aria-label={`Sửa ${customer.fullName}`} title="Chỉnh sửa">✎</button>
                      <button type="button" onClick={() => void deleteCustomer(customer)} aria-label={`Xóa ${customer.fullName}`} title="Xóa khách hàng">×</button>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && <tr><td className="admin-customer-empty" colSpan={8}>Đang tải khách hàng từ Customer Service...</td></tr>}
              {!loading && visibleCustomers.length === 0 && (
                <tr><td className="admin-customer-empty" colSpan={8}>Chưa có khách hàng trong Customer Service. Thêm khách hàng mới để bắt đầu.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="admin-customer-pagination">
          <span>Hiển thị {firstItem} - {lastItem} trong {filteredCustomers.length.toLocaleString("vi-VN")} khách hàng</span>
          <div>
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Trước</button>
            <span>Trang {page} / {pageCount}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Sau</button>
          </div>
        </footer>
      </section>

      {dialog && (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
          <section className="admin-modal admin-customer-modal" role="dialog" aria-modal="true" aria-labelledby="customer-dialog-title">
            <div className="admin-modal-heading">
              <div>
                <h2 id="customer-dialog-title">
                  {dialog.mode === "create" ? "Thêm khách hàng" : dialog.mode === "edit" ? "Chỉnh sửa khách hàng" : "Chi tiết khách hàng"}
                </h2>
                {dialogCustomer && <p>{getCustomerCode(dialogCustomer)}</p>}
              </div>
              <button className="admin-modal-close" type="button" onClick={() => setDialog(null)} aria-label="Đóng">×</button>
            </div>

            {dialog.mode === "details" ? (
              <div className="admin-customer-details">
                <div><span>Họ tên</span><strong>{dialogCustomer.fullName}</strong></div>
                <div><span>Email</span><strong>{dialogCustomer.email}</strong></div>
                <div><span>Số điện thoại</span><strong>{dialogCustomer.phone}</strong></div>
                <div><span>Số đơn</span><strong>{dialogCustomer.bookingCount}</strong></div>
                <div><span>Tổng chi tiêu</span><strong>{MONEY.format(dialogCustomer.totalSpent)}</strong></div>
                <div><span>Đơn gần nhất</span><strong>{displayDate(dialogCustomer.lastBookingDate)}</strong></div>
                <div className="admin-customer-addresses">
                  <span>Địa chỉ</span>
                  {dialogCustomer.addresses?.length
                    ? dialogCustomer.addresses.map((address) => (
                      <p key={address.id}>{address.addressLine}, {address.city}, {address.stateProvince}, {address.country}</p>
                    ))
                    : <p>Chưa có địa chỉ trong Customer Service.</p>}
                </div>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => void deleteCustomer(dialogCustomer)}>Xóa khách hàng</button>
                  <button className="admin-secondary-button" type="button" onClick={() => openEdit(dialogCustomer)}>Chỉnh sửa</button>
                  <button className="admin-primary-button" type="button" onClick={() => setDialog(null)}>Đóng</button>
                </div>
              </div>
            ) : (
              <form className="admin-customer-edit-form" onSubmit={saveCustomer}>
                <label>Họ và tên<input value={form.fullName} onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))} maxLength={150} required /></label>
                <label>Email<input type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} maxLength={254} required /></label>
                <label>Số điện thoại<input type="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} maxLength={30} required /></label>
                <div className="admin-modal-actions">
                  <button className="admin-secondary-button" type="button" onClick={() => setDialog(null)}>Hủy</button>
                  <button className="admin-primary-button" type="submit" disabled={saving}>{saving ? "Đang lưu..." : dialog.mode === "create" ? "Thêm khách hàng" : "Lưu thay đổi"}</button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
