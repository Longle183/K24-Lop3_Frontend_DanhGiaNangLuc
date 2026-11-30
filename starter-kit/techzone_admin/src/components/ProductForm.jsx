import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validateForm(values) {
  const errors = {};
  const trimmedName = values.name.trim();
  if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  if (!values.sku || !SKU_REGEX.test(values.sku)) {
    errors.sku = 'SKU phải có định dạng ABC-1234 (3 chữ in hoa, dấu gạch ngang, 4 chữ số)';
  }

  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const price = Number(values.price);
  if (values.price === '' || values.price === null || !Number.isFinite(price) || price <= 0) {
    errors.price = 'Giá sản phẩm phải là số lớn hơn 0';
  }

  const stock = Number(values.stock);
  if (values.stock === '' || values.stock === null || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}

export default function ProductForm({
  initialValues,
  categories = [],
  submitting = false,
  serverErrors = {},
  onSubmit,
}) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name ?? '',
        sku: initialValues.sku ?? '',
        category: initialValues.category ?? '',
        price: initialValues.price ?? '',
        stock: initialValues.stock ?? '',
        status: initialValues.status ?? 'active',
      });
    }
  }, [initialValues]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: values.name.trim(),
      sku: values.sku,
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status || 'active',
    });
  };

  return (
    <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="name">Tên sản phẩm</label>
        <input
          id="name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          placeholder="Ví dụ: Bàn phím cơ K87"
        />
        {errors.name && (
          <p className="field-error" data-testid="field-error-name">
            {errors.name}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="sku">SKU</label>
        <input
          id="sku"
          name="sku"
          type="text"
          value={values.sku}
          onChange={handleChange}
          placeholder="Ví dụ: KEY-0001"
        />
        {errors.sku && (
          <p className="field-error" data-testid="field-error-sku">
            {errors.sku}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="category">Danh mục</label>
        <select
          id="category"
          name="category"
          value={values.category}
          onChange={handleChange}
        >
          <option value="">-- Chọn danh mục --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="field-error" data-testid="field-error-category">
            {errors.category}
          </p>
        )}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="price">Giá (VNĐ)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={values.price}
            onChange={handleChange}
            placeholder="Ví dụ: 1290000"
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={values.stock}
            onChange={handleChange}
            placeholder="Ví dụ: 10"
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="status">Trạng thái</label>
        <select
          id="status"
          name="status"
          value={values.status}
          onChange={handleChange}
        >
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      <div className="form-actions">
        <Link to="/products" className="btn btn-secondary">
          Quay lại
        </Link>
        <button
          type="submit"
          className="btn btn-primary"
          data-testid="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
        </button>
      </div>
    </form>
  );
}
