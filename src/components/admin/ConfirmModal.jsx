import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isDanger = true,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <div
            className="modal-icon-badge"
            style={{
              backgroundColor: isDanger ? 'var(--color-coral-light)' : 'var(--color-primary-light)',
              color: isDanger ? 'var(--color-coral)' : 'var(--color-primary)',
            }}
          >
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="modal-title">{title}</h3>
            <span className="modal-sub">Confirmation Required</span>
          </div>
          <button
            className="icon-btn"
            style={{ marginLeft: 'auto' }}
            onClick={onCancel}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', margin: '12px 0 20px', lineHeight: 1.5 }}>
          {message}
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`}
            style={
              isDanger
                ? {
                    background: 'var(--color-coral)',
                    color: '#ffffff',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: '600',
                    fontSize: 'var(--fs-xs)',
                  }
                : {}
            }
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
