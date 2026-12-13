import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  ArrowRight,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  Database,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function StudentAuth() {
  const navigate = useNavigate();
  const { signIn, signUp, resetPassword } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentGrade, setStudentGrade] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // If already authenticated and not trying to switch, allow user to continue
  const handleQuickDemo = () => {
    setIdentifier('demo');
    setPassword('study123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await signIn({ username: identifier, password });
        if (!res.success) {
          setError(res.error || 'Failed to sign in. Please verify your credentials.');
        } else {
          navigate('/', { replace: true });
        }
      } else if (mode === 'register') {
        if (password.length < 8) {
          setError('Password must be at least 8 characters');
          setLoading(false);
          return;
        }

        const res = await signUp({
          username,
          email,
          fullName,
          studentGrade,
          password,
        });

        if (!res.success) {
          setError(res.error || 'Registration failed');
        } else {
          setSuccessMsg('Account created in the Java backend.');
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 800);
        }
      } else if (mode === 'forgot') {
        const res = await resetPassword(identifier);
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
            {mode === 'register' && 'Create your student account'}
            {mode === 'forgot' && 'Reset your academic account password'}
          </p>

          <div style={{ marginTop: '10px' }}>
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
              Java backend · MySQL
            </span>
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
        {mode === 'login' && (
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
              demo | study123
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
          <div className="form-group">
            <label className="form-label">
              {mode === 'register' ? 'Username *' : mode === 'forgot' ? 'Email *' : 'Username or Email *'}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={mode === 'forgot' ? 'email' : 'text'}
                className="form-input"
                style={{ paddingLeft: '34px' }}
                placeholder={mode === 'register' ? 'Choose a username' : 'your username or email'}
                value={mode === 'register' ? username : identifier}
                onChange={(e) => (
                  mode === 'register'
                    ? setUsername(e.target.value)
                    : setIdentifier(e.target.value)
                )}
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

          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Full name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={120}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email address *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={254}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Student grade or class *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Grade 10 or Year 2"
                  value={studentGrade}
                  onChange={(e) => setStudentGrade(e.target.value)}
                  maxLength={80}
                  required
                />
              </div>
            </>
          )}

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
            <span>Admin Login</span>
          </Link>
          <Link
            to="/teacher/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              color: 'var(--text-secondary)',
              fontWeight: '600',
            }}
          >
            <GraduationCap size={14} style={{ color: 'var(--color-primary)' }} />
            <span>Teacher Login</span>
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
