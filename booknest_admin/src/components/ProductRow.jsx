import { formatPrice, STATUS_LABELS } from '../utils/format.js';

export default function ProductRow({ product, categoryName, onEdit, onDelete }) {
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="product-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName ?? product.category}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0 ? (
          <span className="out-of-stock">Hết sách</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          className={`product-status ${isActive ? 'is-active' : 'is-inactive'}`}
          data-testid="product-status"
        >
          {isActive ? STATUS_LABELS.active : STATUS_LABELS.inactive}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="product-actions">
          <button
            type="button"
            className="btn btn-sm"
            data-testid="edit-button"
            onClick={() => onEdit?.(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger-outline"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
