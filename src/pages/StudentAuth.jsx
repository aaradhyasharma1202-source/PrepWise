import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  ArrowRight,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  Database,
  Shield,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function StudentAuth() {
  const navigate = useNavigate();
  const { signIn, signUp, resetPassword, isConfigured, isAuthenticated } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [semester, setSemester] = useState('Semester 4');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // If already authenticated and not trying to switch, allow user to continue
  const handleQuickDemo = () => {
    setEmail('arsh.sharma@prepwise.edu');
    setPassword('student123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await signIn({ email, password });
        if (!res.success) {
          setError(res.error || 'Failed to sign in. Please verify your credentials.');
        } else {
          navigate(res.role === 'admin' ? '/admin' : '/', { replace: true });
        }
      } else if (mode === 'register') {
        if (!fullName.trim()) {
          setError('Please provide your full name');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }

        const res = await signUp({
          email,
          password,
          fullName,
          department,
          semester,
        });

        if (!res.success) {
          setError(res.error || 'Registration failed');
        } else {
          setSuccessMsg(
            isConfigured
              ? 'Registration complete! Check your email if email confirmation is enabled, or sign in now.'
              : 'Demo account registered successfully!'
          );
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 800);
        }
      } else if (mode === 'forgot') {
        const res = await resetPassword(email);
        if (!res.success) {
          setError(res.error || 'Could not send reset link');
        } else {
          setSuccessMsg('Password reset instructions sent to your email.');
        }
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-page animate-in">
      <div className="admin-auth-card" style={{ maxWidth: '460px' }}>
        {/* Brand Header */}
        <div className="admin-auth-header">
          <div className="admin-auth-icon-wrap" style={{ background: 'var(--color-primary)' }}>
            <GraduationCap size={28} />
          </div>
          <h1 className="admin-auth-title">PrepWise Student Portal</h1>
          <p className="admin-auth-sub">
            {mode === 'login' && 'Sign in to access your personal academic workspace'}
            {mode === 'register' && 'Create your verified student account'}
            {mode === 'forgot' && 'Reset your academic account password'}
          </p>

          {/* Connection Status Pill */}
          <div style={{ marginTop: '10px' }}>
            {isConfigured ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '700',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-emerald-light)',
                  color: 'var(--color-emerald)',
                  border: '1px solid var(--color-emerald-border)',
                }}
              >
                <Database size={12} />
                Live Supabase PostgreSQL Connected
              </span>
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-amber-light)',
                  color: 'var(--color-amber)',
                  border: '1px solid var(--color-amber-border)',
                }}
              >
                <Database size={12} />
                Offline / Demo Mode (Set .env for live Supabase)
              </span>
            )}
          </div>
        </div>

        {/* Tab switchers: Login / Register */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--border-color)',
            marginBottom: '18px',
          }}
        >
          <button
            type="button"
            className="admin-tab-btn"
            style={{
              flex: 1,
              justifyContent: 'center',
              borderBottom: mode === 'login' ? '2px solid var(--color-primary)' : '2px solid var(--border-color)',
              color: mode === 'login' ? 'var(--color-primary)' : 'var(--text-tertiary)',
              fontWeight: mode === 'login' ? '700' : '500',
            }}
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className="admin-tab-btn"
            style={{
              flex: 1,
              justifyContent: 'center',
              borderBottom: mode === 'register' ? '2px solid var(--color-primary)' : '2px solid var(--border-color)',
              color: mode === 'register' ? 'var(--color-primary)' : 'var(--text-tertiary)',
              fontWeight: mode === 'register' ? '700' : '500',
            }}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Quick Demo Helper (for convenience) */}
        {mode === 'login' && !isConfigured && (
          <div className="demo-credentials-box" style={{ marginBottom: '14px' }}>
            <div className="demo-credentials-top">
              <span>
                <BookOpen size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                Instant Demo Account
              </span>
              <button type="button" className="demo-autofill-btn" onClick={handleQuickDemo}>
                Auto Fill
              </button>
            </div>
            <div className="demo-credentials-creds">
              arsh.sharma@prepwise.edu | student123
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-coral-light)',
              color: 'var(--color-coral)',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '14px',
              border: '1px solid var(--color-coral-border)',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Success message */}
        {successMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-emerald-light)',
              color: 'var(--color-emerald)',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '14px',
              border: '1px solid var(--color-emerald-border)',
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="modal-form">
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="e.g. Arsh Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <User
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-tertiary)',
                  }}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '34px' }}
                placeholder="student@prepwise.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-tertiary)',
                }}
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <label className="form-label">Password *</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-primary)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-xs)',
                      padding: '2px 8px',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-tertiary)',
                  }}
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div className="admin-form-grid-2">
              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  className="form-select"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Semester</label>
                <select
                  className="form-select"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  <option value="Semester 1">Semester 1</option>
                  <option value="Semester 2">Semester 2</option>
                  <option value="Semester 3">Semester 3</option>
                  <option value="Semester 4">Semester 4</option>
                  <option value="Semester 5">Semester 5</option>
                  <option value="Semester 6">Semester 6</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontWeight: '600',
            }}
            disabled={loading}
          >
            <span>
              {loading
                ? 'Processing...'
                : mode === 'login'
                ? 'Sign In to Dashboard'
                : mode === 'register'
                ? 'Complete Student Sign Up'
                : 'Send Reset Link'}
            </span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Admin Gateway link */}
        <div
          style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12px',
            color: 'var(--text-tertiary)',
          }}
        >
          <Link
            to="/admin/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              color: 'var(--text-secondary)',
              fontWeight: '600',
            }}
          >
            <Shield size={14} style={{ color: 'var(--color-primary)' }} />
            <span>Staff & Admin Sign In</span>
          </Link>

          <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
            Continue as Guest
          </Link>
        </div>

        {/* Footer Legal Links */}
        <div
          style={{
            marginTop: '12px',
            textAlign: 'center',
            fontSize: '11px',
            color: 'var(--text-tertiary)',
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <Link to="/privacy" style={{ color: 'inherit' }}>Privacy Policy</Link>
          <span>·</span>
          <Link to="/terms" style={{ color: 'inherit' }}>Terms of Service</Link>
        </div>
      </div>
    </div>
  );
}
