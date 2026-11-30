import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useCategories from '../hooks/useCategories.js';

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const categories = useCategories();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;
    const controller = new AbortController();

    async function fetchProduct() {
      setLoading(true);
      setLoadError('');
      try {
        const res = await api.get(`/products/${id}`, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setInitialValues(res.data);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        if (!controller.signal.aborted) {
          if (err.response?.status === 404) {
            setLoadError('Không tìm thấy sản phẩm');
          } else {
            setLoadError(err.response?.data?.message || 'Không thể tải thông tin sản phẩm');
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();
    return () => controller.abort();
  }, [id, isEdit]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setSubmitError('');
    setServerErrors({});
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const errData = err.response?.data;
      if (status === 409) {
        setServerErrors({ sku: errData?.message || 'SKU đã tồn tại' });
      } else if (status === 400 && errData?.field) {
        setServerErrors({ [errData.field]: errData.message });
      } else {
        setSubmitError(errData?.message || 'Có lỗi xảy ra khi lưu sản phẩm');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && loadError && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{loadError}</p>
          <Link to="/products" className="btn btn-secondary">
            Quay lại danh sách
          </Link>
        </div>
      )}

      {!loading && !loadError && (
        <div className="form-card">
          {submitError && (
            <div className="state-box state-error" data-testid="error-message">
              {submitError}
            </div>
          )}
          <ProductForm
            initialValues={initialValues}
            categories={categories}
            submitting={submitting}
            serverErrors={serverErrors}
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </section>
  );
}
