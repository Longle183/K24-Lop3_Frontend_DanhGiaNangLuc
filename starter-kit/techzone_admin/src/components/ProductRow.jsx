import { useNavigate } from 'react-router-dom';
import { formatPrice, getCategoryName } from '../utils/format.js';

export default function ProductRow({ product, categories = [], onEdit, onDelete }) {
  const navigate = useNavigate();
  const isActive = product.status === 'active';

  const handleEdit = () => {
    if (onEdit) {
      onEdit(product);
    } else {
      navigate(`/products/${product.id}/edit`);
    }
  };

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU" className="cell-sku">
        {product.sku}
      </td>
      <td data-label="Danh mục" className="cell-category">
        {getCategoryName(product.category, categories)}
      </td>
      <td data-label="Giá" className="cell-price">
        {formatPrice(product.price)}
      </td>
      <td data-label="Tồn kho" className="cell-stock">
        {product.stock === 0 ? (
          <span className="stock-out" style={{ color: '#dc2626' }}>
            Hết hàng
          </span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái" className="cell-status">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="cell-actions">
        <div className="row-actions">
          <button
            type="button"
            className="btn-action btn-edit"
            data-testid="edit-button"
            onClick={handleEdit}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-action btn-delete"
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
