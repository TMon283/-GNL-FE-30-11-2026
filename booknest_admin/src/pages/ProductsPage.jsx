import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import useProductSearch, { PAGE_SIZE } from '../hooks/useProductSearch.js';
import useCategories from '../hooks/useCategories.js';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage, STATUS_LABELS } from '../utils/format.js';

const SEARCH_DELAY = 500;

// Đọc và chuẩn hoá tham số trên URL
function readParams(searchParams) {
  const q = (searchParams.get('q') ?? '').trim();
  const category = searchParams.get('category') ?? '';
  const rawStatus = searchParams.get('status') ?? '';
  const status = rawStatus in STATUS_LABELS ? rawStatus : '';
  const rawPage = searchParams.get('page');
  const parsed = Number(rawPage);
  const page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
  return { q, category, status, page, rawPage };
}

export default function ProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { q, category, status, page, rawPage } = readParams(searchParams);

  const { categories } = useCategories();
  const { data, total, loading, error, reload } = useProductSearch({ q, category, status, page });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const categoryNames = useMemo(
    () => (categories.length ? Object.fromEntries(categories.map((c) => [c.id, c.name])) : undefined),
    [categories],
  );

  // Cập nhật URL; đổi từ khoá/bộ lọc thì về trang 1
  function updateParams(changes, { resetPage = true, replace = false } = {}) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value === '' || value === null || value === undefined) next.delete(key);
          else next.set(key, String(value));
        });
        if (resetPage) next.delete('page');
        if (next.get('page') === '1') next.delete('page');
        return next;
      },
      { replace },
    );
  }

  // --- Ô tìm kiếm: giữ giá trị đang gõ, chỉ đẩy lên URL khi ngừng gõ 500 ms ---
  const [term, setTerm] = useState(q);

  // URL đổi (Back/Forward, mở link) -> cập nhật ô tìm kiếm
  useEffect(() => {
    setTerm((current) => (current.trim() === q ? current : q));
  }, [q]);

  useEffect(() => {
    if (term.trim() === q) return undefined;
    const timer = setTimeout(() => updateParams({ q: term.trim() }), SEARCH_DELAY);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term, q]);

  // Chuẩn hoá page không hợp lệ (page=-3, page=abc) hoặc vượt quá số trang (page=999)
  useEffect(() => {
    if (rawPage !== null && rawPage !== String(page)) {
      updateParams({ page }, { resetPage: false, replace: true });
      return;
    }
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, { resetPage: false, replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawPage, page, loading, error, total, totalPages]);

  // --- Xoá ---
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${pendingDelete.id}`);
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      showToast(getErrorMessage(err, 'Xoá sản phẩm thất bại'));
    } finally {
      setDeleting(false);
      setPendingDelete(null);
      reload();
    }
  }

  const hasFilter = Boolean(q || category || status);

  let content;
  if (loading) {
    content = (
      <div className="state-box" data-testid="loading">
        Đang tải danh sách...
      </div>
    );
  } else if (error) {
    content = (
      <div className="state-box state-error">
        <p data-testid="error-message">Không tải được danh sách sản phẩm: {error}</p>
        <button type="button" className="btn" data-testid="retry-button" onClick={reload}>
          Thử lại
        </button>
      </div>
    );
  } else if (data.length === 0) {
    content = (
      <div className="state-box" data-testid="empty-state">
        {hasFilter ? 'Không có sản phẩm nào phù hợp với tìm kiếm.' : 'Chưa có sản phẩm nào.'}
      </div>
    );
  } else {
    content = (
      <ProductTable
        products={data}
        categoryNames={categoryNames}
        onEdit={(p) => navigate(`/products/${p.id}/edit`, { state: { from: location.search } })}
        onDelete={(p) => setPendingDelete(p)}
      />
    );
  }

  return (
    <main className="page">
      <div className="page-head">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          className="input"
          placeholder="Tìm theo tên hoặc SKU"
          aria-label="Tìm kiếm"
          data-testid="search-input"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <select
          className="input"
          aria-label="Lọc theo danh mục"
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          className="input"
          aria-label="Lọc theo trạng thái"
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value })}
        >
          <option value="">Tất cả</option>
          <option value="active">{STATUS_LABELS.active}</option>
          <option value="inactive">{STATUS_LABELS.inactive}</option>
        </select>
      </div>

      {content}

      {!error && total > 0 && (
        <nav className="pagination" aria-label="Phân trang">
          <button
            type="button"
            className="btn"
            data-testid="page-prev"
            disabled={loading || page <= 1}
            onClick={() => updateParams({ page: page - 1 }, { resetPage: false })}
          >
            Trước
          </button>
          <span data-testid="page-current">
            {Math.min(page, totalPages)} / {totalPages}
          </span>
          <button
            type="button"
            className="btn"
            data-testid="page-next"
            disabled={loading || page >= totalPages}
            onClick={() => updateParams({ page: page + 1 }, { resetPage: false })}
          >
            Sau
          </button>
        </nav>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Xoá sản phẩm"
        message={pendingDelete ? `Bạn có chắc muốn xoá "${pendingDelete.name}"?` : ''}
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}
