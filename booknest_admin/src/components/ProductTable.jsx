import ProductRow from './ProductRow.jsx';
import { categoryNames as defaultCategoryNames } from '../data/sample.js';

const columns = ['Tên', 'SKU', 'Danh mục', 'Giá', 'Tồn kho', 'Trạng thái', 'Thao tác'];

export default function ProductTable({ products, categoryNames = defaultCategoryNames, onEdit, onDelete }) {
  return (
    <table className="product-table" data-testid="product-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            categoryName={categoryNames[product.category] ?? product.category}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}
