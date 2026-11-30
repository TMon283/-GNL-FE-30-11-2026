// Hộp xác nhận tự làm (không dùng window.confirm / alert)
export default function ConfirmDialog({ open, title = 'Xác nhận', message, busy = false, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" onClick={busy ? undefined : onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        data-testid="confirm-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="dialog-actions">
          <button type="button" className="btn" data-testid="confirm-no" onClick={onCancel} disabled={busy}>
            Huỷ
          </button>
          <button type="button" className="btn btn-primary" data-testid="confirm-yes" onClick={onConfirm} disabled={busy}>
            {busy ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}
