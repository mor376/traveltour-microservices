import { useEffect, useMemo, useState } from "react";
import { tourService } from "../../services/tourService.js";
import { filterTourImages, getTourImageName } from "./tourImageManagement.js";

const PAGE_SIZE = 12;

function errorMessage(cause) {
  return cause instanceof Error ? cause.message : "Có lỗi xảy ra. Vui lòng thử lại.";
}

async function fetchImageLibrary() {
  const tours = await tourService.getAll();
  const results = await Promise.allSettled(tours.map((tour) => tourService.getImages(tour.id)));
  const images = [];
  const failures = [];

  results.forEach((result, index) => {
    const tour = tours[index];
    if (result.status === "rejected") {
      failures.push(tour.name);
      return;
    }

    result.value.forEach((image) => {
      images.push({ ...image, tourName: tour.name, tourId: image.tourId ?? tour.id });
    });
  });

  return { tours, images, failures };
}

export default function TourImagesPage() {
  const [tours, setTours] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [tourFilter, setTourFilter] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [page, setPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTourId, setNewTourId] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newIsThumbnail, setNewIsThumbnail] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editIsThumbnail, setEditIsThumbnail] = useState(false);
  const [brokenImages, setBrokenImages] = useState(() => new Set());
  const [dimensions, setDimensions] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchImageLibrary()
      .then(({ tours: rows, images: records, failures }) => {
        if (!active) return;
        setTours(rows);
        setImages(records);
        setNewTourId((current) => current || String(rows[0]?.id ?? ""));
        if (failures.length) {
          setError(`Không tải được thư viện ảnh của ${failures.length} tour: ${failures.join(", ")}.`);
        }
      })
      .catch((cause) => { if (active) setError(errorMessage(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredImages = useMemo(() => filterTourImages(images, {
    search,
    tourId: tourFilter,
    tab: activeTab,
    featuredOnly,
    sortOrder
  }), [images, search, tourFilter, activeTab, featuredOnly, sortOrder]);

  const pageCount = Math.max(1, Math.ceil(filteredImages.length / PAGE_SIZE));
  const visibleImages = filteredImages.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedCount = selectedIds.size;
  const firstItem = filteredImages.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min(page * PAGE_SIZE, filteredImages.length);
  const allCount = images.length;
  const thumbnailCount = images.filter((image) => image.isThumbnail).length;
  const otherCount = allCount - thumbnailCount;

  useEffect(() => {
    setPage(1);
  }, [search, tourFilter, activeTab, featuredOnly, sortOrder]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  async function refreshLibrary() {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const { tours: rows, images: records, failures } = await fetchImageLibrary();
      setTours(rows);
      setImages(records);
      setSelectedIds(new Set());
      if (failures.length) {
        setError(`Không tải được thư viện ảnh của ${failures.length} tour: ${failures.join(", ")}.`);
      } else {
        setNotice("Đã làm mới thư viện ảnh.");
      }
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  function toggleSelection(imageId) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(imageId)) next.delete(imageId);
      else next.add(imageId);
      return next;
    });
  }

  function toggleVisibleSelection() {
    const visibleIds = visibleImages.map((image) => image.id);
    const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    setSelectedIds((current) => {
      const next = new Set(current);
      visibleIds.forEach((id) => allVisibleSelected ? next.delete(id) : next.add(id));
      return next;
    });
  }

  async function addImage(event) {
    event.preventDefault();
    if (!newTourId) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await tourService.createImage(Number(newTourId), {
        imageUrl: newImageUrl.trim(),
        isThumbnail: newIsThumbnail
      });
      const tour = tours.find((item) => String(item.id) === newTourId);
      setImages((current) => [...current, { ...saved, tourName: tour?.name ?? "", tourId: saved.tourId ?? Number(newTourId) }]);
      setNewImageUrl("");
      setNewIsThumbnail(false);
      setShowAddForm(false);
      setNotice("Đã thêm ảnh vào thư viện.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  function beginEdit(image) {
    setEditingId(image.id);
    setEditImageUrl(image.imageUrl);
    setEditIsThumbnail(Boolean(image.isThumbnail));
    setError("");
    setNotice("");
  }

  async function saveImage(image) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await tourService.updateImage(image.id, {
        imageUrl: editImageUrl.trim(),
        isThumbnail: editIsThumbnail
      });
      setImages((current) => current.map((item) => item.id === image.id
        ? { ...item, ...saved, tourName: item.tourName }
        : item));
      setBrokenImages((current) => {
        const next = new Set(current);
        next.delete(image.id);
        return next;
      });
      setEditingId(null);
      setNotice("Đã cập nhật ảnh.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function deleteImages(targetImages) {
    if (!targetImages.length) return;
    const prompt = targetImages.length === 1
      ? "Xóa ảnh này khỏi tour?"
      : `Xóa ${targetImages.length} ảnh đã chọn khỏi các tour?`;
    if (!window.confirm(prompt)) return;

    setSaving(true);
    setError("");
    setNotice("");
    const results = await Promise.allSettled(targetImages.map((image) => tourService.deleteImage(image.id)));
    const deletedIds = new Set(
      results.flatMap((result, index) => result.status === "fulfilled" ? [targetImages[index].id] : [])
    );
    setImages((current) => current.filter((image) => !deletedIds.has(image.id)));
    setSelectedIds((current) => new Set([...current].filter((id) => !deletedIds.has(id))));
    setSaving(false);

    const failedCount = results.length - deletedIds.size;
    if (failedCount) {
      setError(`Đã xóa ${deletedIds.size} ảnh, nhưng ${failedCount} ảnh không thể xóa. Vui lòng làm mới để đồng bộ lại.`);
    } else {
      setNotice(`Đã xóa ${deletedIds.size} ảnh.`);
    }
  }

  async function downloadSelected() {
    const chosen = images.filter((image) => selectedIds.has(image.id));
    if (!chosen.length) return;
    setSaving(true);
    setError("");
    setNotice("");
    const failures = [];

    for (const image of chosen) {
      try {
        const response = await fetch(image.imageUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const objectUrl = URL.createObjectURL(await response.blob());
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = getTourImageName(image.imageUrl);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      } catch {
        failures.push(getTourImageName(image.imageUrl));
      }
    }

    setSaving(false);
    if (failures.length) {
      setError(`Không tải được ${failures.length} ảnh. Máy chủ ảnh có thể chặn tải xuống từ trình duyệt: ${failures.join(", ")}.`);
    } else {
      setNotice(`Đã gửi ${chosen.length} ảnh đến trình duyệt để tải xuống.`);
    }
  }

  function renderImageCard(image) {
    const isBroken = brokenImages.has(image.id);
    const isEditing = editingId === image.id;
    const imageName = getTourImageName(image.imageUrl);
    return (
      <article className="admin-library-card" key={image.id}>
        <div className="admin-library-preview">
          {!isBroken ? (
            <img
              src={image.imageUrl}
              alt={imageName}
              loading="lazy"
              onLoad={(event) => {
                const { naturalWidth, naturalHeight } = event.currentTarget;
                setDimensions((current) => current[image.id]
                  ? current
                  : { ...current, [image.id]: `${naturalWidth} × ${naturalHeight}` });
              }}
              onError={() => setBrokenImages((current) => new Set(current).add(image.id))}
            />
          ) : (
            <div className="admin-library-broken" role="img" aria-label="Ảnh không tải được">Ảnh không tải được</div>
          )}
          <span className={`admin-library-kind${image.isThumbnail ? " is-featured" : ""}`}>
            <span aria-hidden="true">{image.isThumbnail ? "▧" : "▤"}</span>
            {image.isThumbnail ? "Ảnh bìa" : "Thư viện"}
          </span>
          {dimensions[image.id] && <span className="admin-library-dimensions">{dimensions[image.id]}</span>}
          <label className="admin-library-select" title="Chọn ảnh">
            <input
              type="checkbox"
              checked={selectedIds.has(image.id)}
              onChange={() => toggleSelection(image.id)}
              aria-label={`Chọn ${imageName}`}
            />
          </label>
          {!isEditing && (
            <div className="admin-library-overlay-actions">
              <button type="button" onClick={() => beginEdit(image)} aria-label={`Sửa ${imageName}`} title="Sửa ảnh">✎</button>
              <button
                type="button"
                onClick={() => void deleteImages([image])}
                disabled={saving}
                aria-label={`Xóa ${imageName}`}
                title="Xóa ảnh"
              >⌫</button>
            </div>
          )}
        </div>
        <div className="admin-library-card-details">
          {isEditing ? (
            <form className="admin-library-edit" onSubmit={(event) => { event.preventDefault(); void saveImage(image); }}>
              <input
                type="url"
                value={editImageUrl}
                onChange={(event) => setEditImageUrl(event.target.value)}
                aria-label="URL ảnh"
                required
              />
              <label><input type="checkbox" checked={editIsThumbnail} onChange={(event) => setEditIsThumbnail(event.target.checked)} /> Ảnh đại diện tour</label>
              <div>
                <button className="admin-primary-button" type="submit" disabled={saving}>Lưu</button>
                <button className="admin-secondary-button" type="button" onClick={() => setEditingId(null)}>Hủy</button>
              </div>
            </form>
          ) : (
            <>
              <strong title={imageName}>{imageName}</strong>
              <span title={image.tourName}>{image.tourName} (ID: {image.tourId})</span>
            </>
          )}
        </div>
      </article>
    );
  }

  const tabs = [
    { id: "all", label: "Tất cả ảnh", count: allCount },
    { id: "thumbnail", label: "Ảnh đại diện tour", count: thumbnailCount },
    { id: "other", label: "Ảnh thư viện", count: otherCount }
  ];

  return (
    <div className="admin-content admin-library-page">
      <div className="admin-library-heading">
        <div>
          <div className="admin-eyebrow">TOUR SERVICE</div>
          <h1>Quản lý Hình ảnh &amp; Thư viện</h1>
          <p>Quản trị <span>/</span> Hình ảnh</p>
        </div>
        <label className="admin-search admin-library-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm kiếm theo tên tour, thẻ ảnh..."
            aria-label="Tìm kiếm theo tour hoặc tên ảnh"
          />
        </label>
        <button className="admin-primary-button" type="button" onClick={() => setShowAddForm((current) => !current)}>
          <span aria-hidden="true">＋</span> Thêm ảnh bằng URL
        </button>
        <button className="admin-secondary-button" type="button" onClick={() => void refreshLibrary()} disabled={loading} aria-label="Làm mới thư viện ảnh">↻</button>
      </div>

      {(error || notice) && (
        <div className={`admin-toast ${error ? "is-error" : "is-success"}`} role={error ? "alert" : "status"}>
          <span>{error || notice}</span>
          <button type="button" onClick={() => { setError(""); setNotice(""); }} aria-label="Đóng thông báo">×</button>
        </div>
      )}

      {showAddForm && (
        <form className="admin-library-add-form" onSubmit={addImage}>
          <div>
            <strong>Thêm ảnh vào thư viện</strong>
            <p>Tour Service hiện lưu ảnh bằng URL; tải tệp trực tiếp chưa được API hỗ trợ.</p>
          </div>
          <label>Tour
            <select value={newTourId} onChange={(event) => setNewTourId(event.target.value)} required>
              {tours.map((tour) => <option value={tour.id} key={tour.id}>{tour.name}</option>)}
            </select>
          </label>
          <label>URL ảnh
            <input type="url" maxLength={1000} value={newImageUrl} onChange={(event) => setNewImageUrl(event.target.value)} placeholder="https://example.com/image.jpg" required />
          </label>
          <label className="admin-library-featured-toggle"><input type="checkbox" checked={newIsThumbnail} onChange={(event) => setNewIsThumbnail(event.target.checked)} /> Ảnh đại diện tour</label>
          <button className="admin-primary-button" type="submit" disabled={saving || !tours.length}>{saving ? "Đang lưu..." : "Thêm ảnh"}</button>
          <button className="admin-secondary-button" type="button" onClick={() => setShowAddForm(false)}>Đóng</button>
        </form>
      )}

      <nav className="admin-library-tabs" aria-label="Nhóm ảnh">
        {tabs.map((tab) => (
          <button
            className={activeTab === tab.id ? "is-active" : ""}
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
          >{tab.label} ({tab.count.toLocaleString("vi-VN")})</button>
        ))}
        <span className="admin-library-tabs-note">Phân nhóm theo dữ liệu ảnh hiện có</span>
      </nav>

      <div className="admin-library-toolbar">
        <label>
          <span>Lọc theo tour</span>
          <select value={tourFilter} onChange={(event) => setTourFilter(event.target.value)} aria-label="Lọc theo tour">
            <option value="">Tất cả tour</option>
            {tours.map((tour) => <option value={tour.id} key={tour.id}>{tour.name}</option>)}
          </select>
        </label>
        <label>
          <span>Sắp xếp</span>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} title="API hiện không có ngày tạo; sắp xếp theo mã ảnh">
            <option value="newest">Mới nhất (mã ảnh)</option>
            <option value="oldest">Cũ nhất (mã ảnh)</option>
          </select>
        </label>
        <label className="admin-library-featured-toggle">
          <input type="checkbox" checked={featuredOnly} onChange={(event) => setFeaturedOnly(event.target.checked)} />
          Chỉ hiện ảnh nổi bật
        </label>
        <span className="admin-toolbar-spacer" />
        <span className="admin-result-count">Đã chọn: {selectedCount} ảnh</span>
        <button className="admin-secondary-button" type="button" disabled={!selectedCount || saving} onClick={() => void downloadSelected()} title="Tải qua trình duyệt; có thể bị chặn bởi CORS">
          ↓ Tải xuống
        </button>
        <button className="admin-secondary-button is-danger" type="button" disabled={!selectedCount || saving} onClick={() => void deleteImages(images.filter((image) => selectedIds.has(image.id)))}>
          ⌫ Xóa ảnh
        </button>
      </div>

      {loading ? (
        <div className="admin-library-empty" role="status">Đang tải thư viện ảnh từ Tour Service...</div>
      ) : (
        <>
          <div className="admin-library-grid">
            <button className="admin-library-upload-tile" type="button" onClick={() => setShowAddForm((current) => !current)}>
              <span aria-hidden="true">⇧</span>
              <strong>Thêm ảnh bằng URL</strong>
              <small>Chọn tour và dán đường dẫn ảnh</small>
              <small>API hiện chưa hỗ trợ tải tệp trực tiếp</small>
            </button>
            {visibleImages.map(renderImageCard)}
          </div>
          {filteredImages.length === 0 && (
            <div className="admin-library-empty">
              {images.length ? "Không tìm thấy ảnh phù hợp với bộ lọc." : "Chưa có hình ảnh nào trong Tour Service."}
            </div>
          )}
          <div className="admin-library-pagination">
            <span>Hiển thị {firstItem} - {lastItem} trong {filteredImages.length.toLocaleString("vi-VN")} ảnh</span>
            <div>
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Trước</button>
              <span>Trang {page} / {pageCount}</span>
              <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Sau</button>
              <label className="admin-library-select-visible">
                <input
                  type="checkbox"
                  checked={visibleImages.length > 0 && visibleImages.every((image) => selectedIds.has(image.id))}
                  onChange={toggleVisibleSelection}
                  aria-label="Chọn tất cả ảnh trên trang"
                />
                Chọn trang
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
