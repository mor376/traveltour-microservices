import { useEffect, useState } from "react";
import { tourService } from "../../services/tourService.js";

const EMPTY_FORM = {
  name: "",
  description: "",
  status: true,
  icon: "island"
};
const PAGE_SIZE = 7;
const CATEGORY_ICONS = [
  { key: "island", glyph: "🏝️", label: "Biển đảo" },
  { key: "culture", glyph: "🏛️", label: "Văn hóa" },
  { key: "wellness", glyph: "🧘", label: "Nghỉ dưỡng" },
  { key: "adventure", glyph: "🧭", label: "Khám phá" },
  { key: "food", glyph: "🍲", label: "Ẩm thực" },
  { key: "family", glyph: "👨‍👩‍👧", label: "Gia đình" },
  { key: "mountain", glyph: "⛰️", label: "Núi rừng" },
  { key: "cruise", glyph: "🚢", label: "Du thuyền" },
  { key: "nature", glyph: "🌿", label: "Thiên nhiên" },
  { key: "luxury", glyph: "⭐", label: "Cao cấp" },
  { key: "city", glyph: "🏙️", label: "Thành phố" },
  { key: "festival", glyph: "🎉", label: "Lễ hội" }
];

function iconKeyFor(category) {
  if (CATEGORY_ICONS.some((icon) => icon.key === category.icon)) return category.icon;
  const name = category.name.toLocaleLowerCase("vi");
  if (name.includes("beach") || name.includes("island") || name.includes("biển")) return "island";
  if (name.includes("culture") || name.includes("heritage") || name.includes("văn hóa")) return "culture";
  if (name.includes("wellness") || name.includes("nghỉ dưỡng")) return "wellness";
  if (name.includes("food") || name.includes("ẩm thực")) return "food";
  if (name.includes("family") || name.includes("gia đình")) return "family";
  if (name.includes("mountain") || name.includes("trekking") || name.includes("backpacking")) return "mountain";
  if (name.includes("cruise")) return "cruise";
  if (name.includes("eco") || name.includes("nature")) return "nature";
  if (name.includes("luxury")) return "luxury";
  if (name.includes("city")) return "city";
  if (name.includes("festival")) return "festival";
  return "adventure";
}

function iconFor(category) {
  return CATEGORY_ICONS.find((icon) => icon.key === iconKeyFor(category)) || CATEGORY_ICONS[0];
}

function errorMessage(cause) {
  return cause instanceof Error ? cause.message : "Có lỗi xảy ra. Vui lòng thử lại.";
}

export default function CategoryManagementPanel({
  categories,
  allCategories,
  tours,
  search,
  setSearch,
  loading,
  onRefresh,
  onReload
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));
  const currentCategories = categories.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const rangeStart = categories.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, categories.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, pageCount));
  }, [pageCount]);

  function updateForm(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      description: category.description || "",
      status: Boolean(category.status),
      icon: iconKeyFor(category)
    });
    setError("");
    setNotice("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: Boolean(form.status),
      icon: form.icon
    };

    try {
      if (editingId === null) await tourService.createCategory(payload);
      else await tourService.updateCategory(editingId, payload);
      await onReload();
      setNotice(editingId === null ? "Đã thêm danh mục." : "Đã cập nhật danh mục.");
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(category) {
    const tourCount = tours.filter((tour) => String(tour.categoryId) === String(category.id)).length;
    const usageWarning = tourCount
      ? ` Danh mục đang được dùng bởi ${tourCount} tour.`
      : "";
    if (!window.confirm(`Xóa danh mục "${category.name}"?${usageWarning}`)) return;

    setError("");
    setNotice("");
    try {
      await tourService.deleteCategory(category.id);
      await onReload();
      if (editingId === category.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setNotice("Đã xóa danh mục.");
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  return (
    <div className="admin-category-management">
      {(error || notice) && (
        <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
          <span>{error || notice}</span>
          <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
        </div>
      )}
      <div className="admin-category-layout">
        <section className="admin-category-form-card">
          <div className="admin-category-card-heading">
            <h2>{editingId === null ? "Thêm danh mục mới" : "Cập nhật danh mục"}</h2>
          </div>
          <form onSubmit={submit}>
            <label className="admin-category-field">
              <span>Mã danh mục</span>
              <input value={editingId === null ? "Tự động tạo khi lưu" : `#${editingId}`} readOnly />
              <small>Mã được Tour Service cấp sau khi tạo.</small>
            </label>
            <label className="admin-category-field">
              <span>Tên danh mục</span>
              <input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                maxLength={150}
                placeholder="Ví dụ: Tour Biển Đảo"
                required
              />
            </label>
            <label className="admin-category-field">
              <span>Mô tả danh mục</span>
              <textarea
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                maxLength={2000}
                rows={4}
                placeholder="Mô tả ngắn về loại hình tour..."
              />
            </label>
            <fieldset className="admin-category-icon-field">
              <legend>Chọn biểu tượng</legend>
              <div className="admin-category-icon-picker">
                {CATEGORY_ICONS.map((icon) => (
                  <button
                    className={form.icon === icon.key ? "is-selected" : ""}
                    type="button"
                    key={icon.key}
                    onClick={() => updateForm("icon", icon.key)}
                    aria-label={icon.label}
                    aria-pressed={form.icon === icon.key}
                    title={icon.label}
                  >{icon.glyph}</button>
                ))}
              </div>
            </fieldset>
            <label className="admin-category-status-toggle">
              <input type="checkbox" checked={Boolean(form.status)} onChange={(event) => updateForm("status", event.target.checked)} />
              <span className="admin-category-switch" aria-hidden="true" />
              <span>{form.status ? "Hoạt động" : "Tạm ngưng"}</span>
            </label>
            <div className="admin-category-form-actions">
              {editingId !== null && <button className="admin-secondary-button" type="button" onClick={cancelEdit} disabled={saving}>Hủy</button>}
              <button className="admin-tour-create" type="submit" disabled={saving}>
                {saving ? "Đang lưu..." : editingId === null ? "Thêm mới" : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </section>

        <section className="admin-category-list-card">
          <div className="admin-category-list-heading">
            <div>
              <h2>Danh sách danh mục ({allCategories.length})</h2>
              <p>{allCategories.filter((category) => category.status).length} đang hoạt động</p>
            </div>
            <button className="admin-secondary-button" type="button" onClick={onRefresh} disabled={loading}>↻ Làm mới</button>
          </div>
          <div className="admin-category-search-row">
            <label className="admin-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm kiếm danh mục..."
                aria-label="Tìm kiếm danh mục"
              />
            </label>
            <span>{categories.length} kết quả</span>
          </div>
          <div className="admin-table-scroll">
            <table className="admin-data-table admin-category-table">
              <thead>
                <tr>
                  <th>MÃ</th>
                  <th>ICON</th>
                  <th>TÊN DANH MỤC</th>
                  <th>MÔ TẢ</th>
                  <th>SỐ TOUR</th>
                  <th>TRẠNG THÁI</th>
                  <th>THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {currentCategories.map((category) => {
                  const icon = iconFor(category);
                  const tourCount = tours.filter((tour) => String(tour.categoryId) === String(category.id)).length;
                  return (
                    <tr key={category.id}>
                      <td className="admin-id">#{category.id}</td>
                      <td><span className={`admin-category-icon admin-category-icon-${category.id % 6}`}>{icon.glyph}</span></td>
                      <td><strong className="admin-primary-cell">{category.name}</strong></td>
                      <td className="admin-category-description" title={category.description || ""}>{category.description || "—"}</td>
                      <td>{tourCount}</td>
                      <td><span className={`admin-status ${category.status ? "status-active" : "status-muted"}`}>{category.status ? "Hoạt động" : "Tạm ngưng"}</span></td>
                      <td>
                        <div className="admin-row-actions">
                          <button className="admin-icon-button" type="button" onClick={() => startEdit(category)} aria-label={`Sửa ${category.name}`}>✎</button>
                          <button className="admin-icon-button is-danger" type="button" onClick={() => void removeCategory(category)} aria-label={`Xóa ${category.name}`}>×</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {loading && <tr><td className="admin-empty-row" colSpan={7}>Đang tải dữ liệu từ backend...</td></tr>}
                {!loading && categories.length === 0 && <tr><td className="admin-empty-row" colSpan={7}>Không tìm thấy danh mục phù hợp.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="admin-category-pagination">
            <span>Hiển thị {rangeStart}–{rangeEnd} trong tổng số {categories.length} danh mục</span>
            <div>
              <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1}>Trước</button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                <button className={page === currentPage ? "is-active" : ""} type="button" key={page} onClick={() => setCurrentPage(page)} aria-current={page === currentPage ? "page" : undefined}>{page}</button>
              ))}
              <button type="button" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} disabled={currentPage === pageCount}>Sau</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
