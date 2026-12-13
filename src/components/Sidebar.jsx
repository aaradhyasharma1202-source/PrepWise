import { NavLink, Link, useLocation } from 'react-router-dom';
import { useLayoutEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  BarChart3,
  Users,
  Flame,
  Sun,
  Moon,
  Timer,
  GraduationCap,
  Shield,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/classes', label: 'My Classes', icon: Users },
];

export default function Sidebar({ onOpenTimer }) {
  const location = useLocation();
  const navRef = useRef(null);
  const itemRefs = useRef(new Map());
  const previousActivePath = useRef(null);
  const settleTimer = useRef(null);
  const [bubble, setBubble] = useState(null);
  const [isBubbleMoving, setIsBubbleMoving] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user: authUser, profile, signOut, isAuthenticated } = useAuth();

  const displayName =
    profile?.full_name || authUser?.name || authUser?.username || 'Student';
  const avatarLetter = (displayName[0] || 'A').toUpperCase();
  const deptLabel = profile?.department
    ? `${profile?.semester || 'Student'} · ${profile.department}`
    : 'Student account';
  const activePath = navItems.find((item) => (
    item.to === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.to)
  ))?.to || '/';

  useLayoutEffect(() => {
    const nav = navRef.current;
    const activeItem = itemRefs.current.get(activePath);
    if (!nav || !activeItem) return undefined;

    const updateBubble = () => {
      const navRect = nav.getBoundingClientRect();
      const itemRect = activeItem.getBoundingClientRect();
      setBubble({
        left: itemRect.left - navRect.left,
        top: itemRect.top - navRect.top,
        width: itemRect.width,
        height: itemRect.height,
      });
    };

    updateBubble();
    const resizeObserver = new ResizeObserver(updateBubble);
    resizeObserver.observe(nav);
    resizeObserver.observe(activeItem);
    window.addEventListener('resize', updateBubble);
    window.addEventListener('scroll', updateBubble, true);

    const changedSelection = previousActivePath.current !== null
      && previousActivePath.current !== activePath;
    previousActivePath.current = activePath;
    if (changedSelection) {
      setIsBubbleMoving(true);
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => setIsBubbleMoving(false), 480);
    }

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateBubble);
      window.removeEventListener('scroll', updateBubble, true);
    };
  }, [activePath]);

  useLayoutEffect(() => () => window.clearTimeout(settleTimer.current), []);

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <Link to="/" className="brand-logo-wrap" title="PrepWise Home">
          <div className="brand-icon-box">
            <GraduationCap size={20} className="brand-icon" />
          </div>
          <div>
            <h1 className="brand-title">PrepWise</h1>
            <span className="brand-subtitle">Smart Exam Prep</span>
          </div>
        </Link>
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
      <nav className="sidebar-nav" ref={navRef}>
        <div className="nav-section-label">Main Menu</div>
        {bubble && (
          <span
            className={`sidebar-selection-bubble ${isBubbleMoving ? 'is-moving' : ''}`}
            aria-hidden="true"
            style={{
              '--bubble-left': `${bubble.left}px`,
              '--bubble-top': `${bubble.top}px`,
              '--bubble-width': `${bubble.width}px`,
              '--bubble-height': `${bubble.height}px`,
            }}
          />
        )}
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            ref={(node) => {
              if (node) itemRefs.current.set(item.to, node);
              else itemRefs.current.delete(item.to);
            }}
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
          <span className="hot-badge">Timer</span>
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

        {/* Legal & Policy Links */}
        <div style={{ display: 'flex', gap: '8px', padding: '2px 10px', fontSize: '11px', color: 'var(--text-tertiary)' }}>
          <Link to="/privacy" style={{ color: 'inherit' }}>Privacy</Link>
          <span>·</span>
          <Link to="/terms" style={{ color: 'inherit' }}>Terms</Link>
        </div>

        {/* Admin Portal Gateway */}
        <Link
          to="/admin"
          className="nav-item"
          style={{
            fontSize: '11px',
            padding: '6px 10px',
            color: 'var(--text-tertiary)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
          title="Staff / Administrator Portal"
        >
          <Shield size={14} />
          <span>Admin Portal</span>
        </Link>

        {/* User profile & Auth actions */}
        {isAuthenticated ? (
          <div className="sidebar-user" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
              <div className="sidebar-avatar-wrap">
                <div className="sidebar-avatar">{avatarLetter}</div>
                <span className="online-indicator" title="Active Study Status" />
              </div>
              <div className="sidebar-user-details">
                <div className="sidebar-user-name" title={displayName}>
                  {displayName}
                </div>
                <div className="sidebar-user-label">{deptLabel}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={signOut}
              title="Sign Out"
              style={{
                color: 'var(--text-tertiary)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="btn btn-primary"
            style={{
              fontSize: '11px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <LogIn size={14} />
            <span>Student Sign In</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
