export const SKU_PATTERN = /^[A-Z]{2}-\d{5}$/;

// Trả về object lỗi theo tên trường; rỗng nghĩa là hợp lệ
export default function validateProduct(values) {
  const errors = {};

  const name = String(values.name ?? '').trim();
  if (!name) errors.name = 'Vui lòng nhập tên sản phẩm';
  else if (name.length < 3 || name.length > 100) errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';

  const sku = String(values.sku ?? '');
  if (!sku.trim()) errors.sku = 'Vui lòng nhập SKU';
  else if (!SKU_PATTERN.test(sku)) errors.sku = 'SKU phải có dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số)';

  if (!values.category) errors.category = 'Vui lòng chọn danh mục';

  const priceRaw = String(values.price ?? '').trim();
  const price = Number(priceRaw);
  if (priceRaw === '') errors.price = 'Vui lòng nhập giá';
  else if (!Number.isFinite(price) || price <= 0) errors.price = 'Giá phải là số lớn hơn 0';

  const stockRaw = String(values.stock ?? '').trim();
  const stock = Number(stockRaw);
  if (stockRaw === '') errors.stock = 'Vui lòng nhập tồn kho';
  else if (!Number.isInteger(stock) || stock < 0) errors.stock = 'Tồn kho phải là số nguyên không âm';

  return errors;
}
