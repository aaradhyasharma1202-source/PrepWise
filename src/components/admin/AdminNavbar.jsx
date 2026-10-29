import { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Menu,
  Bell,
  Sun,
  Moon,
  Search,
  LogOut,
  CheckCheck,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useTheme } from '../../context/ThemeContext';

const routeTitleMap = {
  '/admin': { title: 'Admin Overview', path: 'Administration / Dashboard' },
  '/admin/students': { title: 'Student Management', path: 'Administration / Students' },
  '/admin/academic': { title: 'Academic Management', path: 'Administration / Academics' },
  '/admin/analytics': { title: 'Analytics & Reports', path: 'Administration / Reports' },
};

export default function AdminNavbar({ onToggleMobile }) {
  const location = useLocation();
  const { adminUser, notifications, markNotificationRead, markAllNotificationsRead, logout } =
    useAdmin();
  const { theme, toggleTheme } = useTheme();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const routeInfo = routeTitleMap[location.pathname] || {
    title: 'Admin Portal',
    path: 'Administration',
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
        {/* Quick Search */}
        <div className="admin-search-box">
          <Search size={14} className="admin-search-icon" />
          <input
            type="text"
            placeholder="Search records, students..."
            aria-label="Search records"
          />
        </div>

        {/* Theme Toggle */}
        <button
          className="admin-notif-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            className="admin-notif-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            title="Notifications"
            aria-label="View notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="admin-notif-dot" />}
          </button>

          {notifOpen && (
            <div className="admin-notif-dropdown">
              <div className="admin-notif-header">
                <span className="admin-notif-title">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    className="admin-notif-clear-btn"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="admin-notif-list">
                {notifications.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '11px' }}>
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`admin-notif-item ${n.unread ? 'unread' : ''}`}
                      onClick={() => markNotificationRead(n.id)}
                    >
                      <div className="admin-notif-item-top">
                        <span>{n.title}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                          {n.time}
                        </span>
                      </div>
                      <p className="admin-notif-item-msg">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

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
