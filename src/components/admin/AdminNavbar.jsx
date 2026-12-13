import { useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, LogOut } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useTheme } from '../../context/ThemeContext';

const routeTitleMap = {
  '/admin': { title: 'Admin Overview', path: 'Administration / Dashboard' },
  '/admin/teachers': { title: 'Teacher Management', path: 'Administration / Teachers' },
  '/admin/students': { title: 'Student Management', path: 'Administration / Students' },
  '/admin/academic': { title: 'Academic Management', path: 'Administration / Academics' },
  '/admin/analytics': { title: 'Analytics & Reports', path: 'Administration / Reports' },
};

export default function AdminNavbar({ onToggleMobile }) {
  const location = useLocation();
  const { adminUser, logout } = useAdmin();
  const { theme, toggleTheme } = useTheme();

  const routeInfo = routeTitleMap[location.pathname] || {
    title: 'Admin Portal',
    path: 'Administration',
  };

  return (
    <header className="admin-navbar">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="admin-navbar-left">
        <button
          className="admin-mobile-toggle"
          onClick={onToggleMobile}
          aria-label="Open sidebar menu"
        >
          <Menu size={20} />
        </button>

        <div className="admin-breadcrumbs">
          <span className="admin-breadcrumb-path">{routeInfo.path}</span>
          <h1 className="admin-page-title-text">{routeInfo.title}</h1>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="admin-navbar-right">
        {/* Theme Toggle */}
        <button
          className="admin-notif-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Profile and Quick Logout */}
        <div className="admin-user-menu">
          <div className="admin-avatar">{adminUser.avatar}</div>
          <div className="admin-user-info">
            <span className="admin-user-name">{adminUser.name}</span>
            <span className="admin-user-role">Administrator</span>
          </div>
          <button
            className="admin-logout-btn"
            onClick={logout}
            title="Sign out of Admin Portal"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
