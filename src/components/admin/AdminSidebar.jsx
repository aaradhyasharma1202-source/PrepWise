import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Shield,
  GraduationCap,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export default function AdminSidebar({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  closeMobile,
}) {
  const { students, logout, resetToDefaultData } = useAdmin();

  const navLinks = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    {
      to: '/admin/students',
      label: 'Students',
      icon: Users,
      badge: students.length,
    },
    { to: '/admin/academic', label: 'Academic Mgmt', icon: BookOpen },
    { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 115 }}
          onClick={closeMobile}
        />
      )}

      <aside
        className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${
          isMobileOpen ? 'mobile-open' : ''
        }`}
      >
        {/* Brand */}
        <div className="admin-sidebar-header">
          <Link to="/admin" className="admin-brand-wrap" onClick={closeMobile}>
            <div className="admin-brand-icon">
              <Shield size={20} />
            </div>
            <div className="admin-brand-text">
              <span className="admin-brand-title">PrepWise</span>
              <span className="admin-role-badge">Academic Admin</span>
            </div>
          </Link>

          <button
            className="sidebar-collapse-toggle"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label="Toggle admin sidebar"
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="admin-sidebar-nav">
          <div className="admin-nav-section-title">Administration</div>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? 'admin-nav-item active' : 'admin-nav-item'
              }
              onClick={closeMobile}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon size={19} style={{ flexShrink: 0 }} />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="admin-nav-badge">{item.badge}</span>
              )}
            </NavLink>
          ))}

          <div className="admin-nav-section-title" style={{ marginTop: '16px' }}>
            System Tools
          </div>

          <button
            className="admin-nav-item"
            style={{ width: '100%', textAlign: 'left', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}
            onClick={() => {
              if (window.confirm('Reset all demo data back to default initial state?')) {
                resetToDefaultData();
              }
            }}
            title={isCollapsed ? 'Reset Demo Data' : undefined}
          >
            <RefreshCw size={18} style={{ flexShrink: 0 }} />
            <span>Reset Demo Data</span>
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="admin-sidebar-footer">
          {/* Quick link to student interface */}
          <Link
            to="/"
            className="admin-student-portal-btn"
            title="Open Student Dashboard"
          >
            <GraduationCap size={16} style={{ flexShrink: 0 }} />
            <span>Student Portal</span>
          </Link>

          <button
            className="admin-student-portal-btn"
            style={{ color: 'var(--color-coral)' }}
            onClick={logout}
            title="Sign Out"
          >
            <LogOut size={16} style={{ flexShrink: 0 }} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
