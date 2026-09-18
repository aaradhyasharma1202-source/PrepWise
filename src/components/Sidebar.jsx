import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  BarChart3,
  Flame,
  Sun,
  Moon,
  Timer,
  GraduationCap,
} from 'lucide-react';
import { user } from '../data/data';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
];

export default function Sidebar({ onOpenTimer }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-logo-wrap">
          <div className="brand-icon-box">
            <GraduationCap size={20} className="brand-icon" />
          </div>
          <div>
            <h1 className="brand-title">PrepWise</h1>
            <span className="brand-subtitle">Smart Exam Prep</span>
          </div>
        </div>
      </div>

      {/* Streak Widget Box */}
      <div className="sidebar-streak-card">
        <div className="streak-icon-wrap">
          <Flame size={16} />
        </div>
        <div className="streak-info">
          <span className="streak-count">4-Day Streak!</span>
          <span className="streak-sub">Keep the momentum going</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => (isActive ? 'active nav-item' : 'nav-item')}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop: '16px' }}>
          Study Tools
        </div>
        <button
          className="nav-item timer-shortcut-btn"
          onClick={() => onOpenTimer && onOpenTimer('Focus Session')}
        >
          <Timer size={18} />
          <span>Focus Timer (25m)</span>
          <span className="hot-pill">Timer</span>
        </button>
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        {/* Theme Toggle */}
        <div className="theme-toggle-row">
          <span className="theme-toggle-label">
            {theme === 'dark' ? 'Night Mode' : 'Day Mode'}
          </span>
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle theme"
          >
            <span className={`toggle-slider ${theme === 'dark' ? 'dark' : ''}`}>
              {theme === 'dark' ? <Moon size={12} /> : <Sun size={12} />}
            </span>
          </button>
        </div>

        {/* User profile */}
        <div className="sidebar-user">
          <div className="sidebar-avatar-wrap">
            <div className="sidebar-avatar">{user.name[0]}</div>
            <span className="online-indicator" title="Active Study Status" />
          </div>
          <div className="sidebar-user-details">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-label">Semester 4 · CS</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
