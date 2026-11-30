import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useCategories from '../hooks/useCategories.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 12;

function parsePageParam(rawPage) {
  if (!rawPage) return 1;
  const num = Number(rawPage);
  if (!Number.isInteger(num) || num < 1) return 1;
  return num;
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const categories = useCategories();

  const urlQ = (searchParams.get('q') || '').trim();
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPage = searchParams.get('page');
  const page = parsePageParam(rawPage);

  const [searchInput, setSearchInput] = useState(urlQ);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const updateUrlParams = useCallback(
    (overrides, replace = false) => {
      const nextQ = overrides.q !== undefined ? overrides.q : urlQ;
      const nextCategory = overrides.category !== undefined ? overrides.category : urlCategory;
      const nextStatus = overrides.status !== undefined ? overrides.status : urlStatus;
      const nextPage = overrides.page !== undefined ? overrides.page : page;

      const next = new URLSearchParams();
      if (nextQ) next.set('q', nextQ);
      if (nextCategory) next.set('category', nextCategory);
      if (nextStatus) next.set('status', nextStatus);
      if (nextPage > 1) next.set('page', String(nextPage));

      setSearchParams(next, { replace });
    },
    [urlQ, urlCategory, urlStatus, page, setSearchParams],
  );

  useEffect(() => {
    if (rawPage !== null && String(page) !== rawPage && !(page === 1 && rawPage === '1')) {
      updateUrlParams({ page }, true);
    }
  }, [rawPage, page, updateUrlParams]);

  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQ) return;

    const timer = setTimeout(() => {
      updateUrlParams({ q: trimmed, page: 1 });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, urlQ, updateUrlParams]);

  const { data: products, total, loading, error, refetch, isSynced } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useEffect(() => {
    if (isSynced && !loading && !error && page > totalPages) {
      updateUrlParams({ page: totalPages }, true);
    }
  }, [isSynced, loading, error, page, totalPages, updateUrlParams]);

  const handleCategoryChange = (e) => {
    updateUrlParams({ category: e.target.value, page: 1 });
  };

  const handleStatusChange = (e) => {
    updateUrlParams({ status: e.target.value, page: 1 });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateUrlParams({ page: nextPage });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="products-page">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" className="btn btn-primary" data-testid="add-button">
          Thêm sản phẩm
        </Link>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          className="filter-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Tìm kiếm sản phẩm"
        />

        <select
          className="filter-select"
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
          aria-label="Lọc danh mục"
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
          aria-label="Lọc trạng thái"
        >
          <option value="">Tất cả</option>
          <option value="active">Đang kinh doanh</option>
          <option value="inactive">Ngừng kinh doanh</option>
        </select>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" data-testid="retry-button" onClick={refetch}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào phù hợp.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categories={categories}
          onDelete={(product) => setDeleteTarget(product)}
        />
      )}

      <div className="pagination" data-testid="pagination">
        <button
          type="button"
          className="btn btn-secondary"
          data-testid="page-prev"
          disabled={page <= 1}
          onClick={() => handlePageChange(page - 1)}
        >
          Trang trước
        </button>
        <span className="page-current" data-testid="page-current">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          data-testid="page-next"
          disabled={page >= totalPages}
          onClick={() => handlePageChange(page + 1)}
        >
          Trang sau
        </button>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xoá sản phẩm"
        message={
          deleteTarget
            ? `Bạn có chắc chắn muốn xoá sản phẩm "${deleteTarget.name}" (${deleteTarget.sku})?`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
