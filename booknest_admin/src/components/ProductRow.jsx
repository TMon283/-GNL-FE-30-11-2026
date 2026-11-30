const priceFormater = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'đ' })

export default function ProductRow({ product, categoryName = product.category, onEdit, onDelete }) {
  const isActive = product.status === 'active';
  
  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="product-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName}</td>
      <td data-label="Giá">{priceFormater.format(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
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
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="product-actions">
          <button type="button" data-testid="edit-button" onClick={() => onEdit?.(product.id)}>
            Sửa
          </button>
          <button type="button" data-testid="delete-button" onClick={() => onDelete?.(product)}>
            Xóa
          </button>
        </div>
      </td>
    </tr>
  );
}