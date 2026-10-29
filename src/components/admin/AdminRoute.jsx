import { Navigate, Outlet } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { Loader } from 'lucide-react';

export default function AdminRoute() {
  const { isAdminAuthenticated } = useAdmin();
  const { isAdmin, loading, isConfigured } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          background: 'var(--bg-app)',
          color: 'var(--text-secondary)',
        }}
      >
        <Loader size={28} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
        <span style={{ fontSize: '13px', fontWeight: '500' }}>Verifying Administrator Authorization...</span>
      </div>
    );
  }

  // When live Supabase is configured, enforce role check
  if (isConfigured && !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  // When in offline/demo mode, check admin state
  if (!isConfigured && !isAdminAuthenticated && !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
