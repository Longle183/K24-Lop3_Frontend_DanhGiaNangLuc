export default function ConfirmDialog({ open, title, message, loading, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true">
      <div className="confirm-dialog" data-testid="confirm-dialog">
        <h2 className="confirm-title">{title || 'Xác nhận xoá'}</h2>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          <button
            type="button"
            className="btn btn-secondary"
            data-testid="confirm-no"
            onClick={onCancel}
            disabled={loading}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn btn-danger"
            data-testid="confirm-yes"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Đang xoá...' : 'Xoá'}
          </button>
        </div>
      </div>
    </div>
  );
}
