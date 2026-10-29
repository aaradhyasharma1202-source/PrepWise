import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export default function AdminToast() {
  const { toasts, removeToast } = useAdmin();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="admin-toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        let iconColor = 'var(--color-emerald)';

        if (toast.type === 'warning') {
          Icon = AlertTriangle;
          iconColor = 'var(--color-amber)';
        } else if (toast.type === 'error') {
          Icon = XCircle;
          iconColor = 'var(--color-coral)';
        } else if (toast.type === 'info') {
          Icon = Info;
          iconColor = 'var(--color-primary)';
        }

        return (
          <div key={toast.id} className={`admin-toast ${toast.type}`}>
            <Icon size={18} style={{ color: iconColor, flexShrink: 0 }} />
            <span>{toast.message}</span>
            <button
              className="admin-toast-close"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
