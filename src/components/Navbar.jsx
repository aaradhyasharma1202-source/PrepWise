import { NavLink, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  BarChart3,
  Timer,
  Sun,
  Moon,
  GraduationCap,
  User,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
];

const pageTitles = {
  '/': 'Dashboard',
  '/subjects': 'Subjects',
  '/planner': 'Planner',
  '/progress': 'Progress',
};

export default function Navbar({ onOpenTimer }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, profile } = useAuth();

  const getTitle = () => {
    if (location.pathname.startsWith('/subjects/')) return 'Subject Details';
    return pageTitles[location.pathname] || 'PrepWise';
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="mobile-header">
        <Link to="/" className="mobile-header-brand" title="PrepWise Home">
          <div className="mobile-brand-icon">
            <GraduationCap size={18} />
          </div>
          <h1>{getTitle()}</h1>
        </Link>

        <div className="mobile-header-actions">
          <Link
            to={isAuthenticated ? '/' : '/auth'}
            className="mobile-action-btn"
            title={isAuthenticated ? (profile?.full_name || 'My Profile') : 'Sign In'}
          >
            <User size={18} />
          </Link>
          <button
            className="mobile-action-btn"
            onClick={() => onOpenTimer && onOpenTimer('Quick Study')}
            title="Focus Timer"
          >
            <Timer size={18} />
          </button>
          <button
            className="mobile-action-btn"
            onClick={toggleTheme}
            title="Toggle theme"
          >
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <div className="mobile-bottom-nav">
        <nav>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'active mobile-nav-tab' : 'mobile-nav-tab')}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
}
