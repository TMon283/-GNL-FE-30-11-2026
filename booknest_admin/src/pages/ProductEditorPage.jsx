import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import useCategories from '../hooks/useCategories.js';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../utils/format.js';

const NOT_FOUND = 'Không tìm thấy sản phẩm';

export default function ProductEditorPage() {
  const { id } = useParams();
  const isEdit = id !== undefined;
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const { categories } = useCategories();

  // Khi sửa: quay về đúng trang/bộ lọc của danh sách trước đó
  const backTo = `/products${isEdit ? location.state?.from ?? '' : ''}`;

  const [product, setProduct] = useState(null);
  const [loadState, setLoadState] = useState(isEdit ? 'loading' : 'ready');
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false); // chặn bấm nhiều lần trước khi nút kịp bị khoá

  useEffect(() => {
    if (!isEdit) return undefined;
    const controller = new AbortController();
    setLoadState('loading');
    api
      .get(`/products/${id}`, { signal: controller.signal })
      .then((res) => {
        const p = res.data;
        setProduct({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: String(p.price ?? ''),
          stock: String(p.stock ?? ''),
          status: p.status ?? 'active',
        });
        setLoadState('ready');
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err?.response?.status === 404) {
          setLoadState('notfound');
        } else {
          setLoadError(getErrorMessage(err));
          setLoadState('error');
        }
      });
    return () => controller.abort();
  }, [id, isEdit, reloadKey]);

  async function handleSubmit(payload) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
        navigate(backTo);
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
        navigate('/products');
      }
    } catch (err) {
      submittingRef.current = false;
      setSubmitting(false);
      const status = err?.response?.status;
      const body = err?.response?.data ?? {};
      if (status === 409) {
        throw { fieldErrors: { sku: body.message || 'SKU đã tồn tại' } };
      }
      if (status === 404) {
        setLoadState('notfound');
        throw { fieldErrors: {} };
      }
      if (status === 400 && body.field) {
        throw { fieldErrors: { [body.field]: body.message } };
      }
      throw { fieldErrors: { form: getErrorMessage(err, 'Lưu sản phẩm thất bại') } };
    }
  }

  let content;
  if (loadState === 'loading') {
    content = <div className="state-box" data-testid="loading">Đang tải sản phẩm...</div>;
  } else if (loadState === 'notfound') {
    content = (
      <div className="state-box state-error">
        <p data-testid="not-found">{NOT_FOUND}</p>
        <button type="button" className="btn" onClick={() => navigate(backTo)}>
          Về danh sách
        </button>
      </div>
    );
  } else if (loadState === 'error') {
    content = (
      <div className="state-box state-error">
        <p data-testid="error-message">{loadError}</p>
        <button type="button" className="btn" data-testid="retry-button" onClick={() => setReloadKey((k) => k + 1)}>
          Thử lại
        </button>
      </div>
    );
  } else {
    content = (
      <ProductForm
        key={id ?? 'new'}
        initialValues={product ?? undefined}
        categories={categories}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate(backTo)}
        submitLabel={isEdit ? 'Lưu thay đổi' : 'Lưu'}
      />
    );
  }

  return (
    <main className="page page-narrow">
      <div className="page-head">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>
      {content}
    </main>
  );
}
