import { useState } from 'react';
import validateProduct from '../utils/validateProduct.js';
import { STATUS_LABELS } from '../utils/format.js';

export const EMPTY_PRODUCT = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' };

// Form dùng chung cho thêm và sửa.
// onSubmit(values) trả về Promise; nếu reject với { fieldErrors } thì hiện lỗi dưới trường tương ứng.
export default function ProductForm({ initialValues = EMPTY_PRODUCT, categories, submitting, onSubmit, onCancel, submitLabel = 'Lưu' }) {
  const [values, setValues] = useState({ ...EMPTY_PRODUCT, ...initialValues });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const found = validateProduct(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await onSubmit({
        name: values.name.trim(),
        sku: values.sku,
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        status: values.status,
      });
    } catch (err) {
      if (err?.fieldErrors) setErrors(err.fieldErrors);
    }
  }

  const fieldError = (name) =>
    errors[name] ? (
      <p className="field-error" id={`${name}-error`} data-testid={`field-error-${name}`}>
        {errors[name]}
      </p>
    ) : null;

  const invalid = (name) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="name">Tên sản phẩm</label>
        <input id="name" name="name" className="input" value={values.name} onChange={handleChange} {...invalid('name')} />
        {fieldError('name')}
      </div>

      <div className="form-field">
        <label htmlFor="sku">SKU</label>
        <input id="sku" name="sku" className="input" placeholder="AB-12345" value={values.sku} onChange={handleChange} {...invalid('sku')} />
        {fieldError('sku')}
      </div>

      <div className="form-field">
        <label htmlFor="category">Danh mục</label>
        <select id="category" name="category" className="input" value={values.category} onChange={handleChange} {...invalid('category')}>
          <option value="">-- Chọn danh mục --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {fieldError('category')}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="price">Giá (₫)</label>
          <input id="price" name="price" type="number" className="input" value={values.price} onChange={handleChange} {...invalid('price')} />
          {fieldError('price')}
        </div>

        <div className="form-field">
          <label htmlFor="stock">Tồn kho</label>
          <input id="stock" name="stock" type="number" step="1" className="input" value={values.stock} onChange={handleChange} {...invalid('stock')} />
          {fieldError('stock')}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="status">Trạng thái</label>
        <select id="status" name="status" className="input" value={values.status} onChange={handleChange}>
          <option value="active">{STATUS_LABELS.active}</option>
          <option value="inactive">{STATUS_LABELS.inactive}</option>
        </select>
        {fieldError('status')}
      </div>

      {errors.form && <p className="form-error" role="alert" data-testid="form-error">{errors.form}</p>}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel} disabled={submitting}>
          Huỷ
        </button>
        <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={submitting}>
          {submitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
