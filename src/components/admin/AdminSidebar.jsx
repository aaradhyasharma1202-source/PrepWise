import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  BookOpen,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Shield,
  GraduationCap,
  LogOut,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export default function AdminSidebar({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  closeMobile,
}) {
  const { logout } = useAdmin();

  const navLinks = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/teachers', label: 'Teachers', icon: UserPlus },
    {
      to: '/admin/students',
      label: 'Students',
      icon: Users,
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
            </NavLink>
          ))}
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
