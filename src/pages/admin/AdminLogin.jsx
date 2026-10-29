import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Info,
  ShieldCheck,
  GraduationCap,
  Database,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import '../../styles/admin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { isAdminAuthenticated, login: adminContextLogin } = useAdmin();
  const { signIn: authSignIn, isConfigured, signOut } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // If already authenticated as admin, redirect to /admin
  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAdminAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isConfigured) {
        // Authenticate via real Supabase Auth
        const res = await authSignIn({ email, password });
        if (!res.success) {
          setError(res.error || 'Invalid credentials.');
          setIsLoading(false);
          return;
        }

        // Check if user has the admin role
        if (res.role !== 'admin') {
          await signOut();
          setError(
            "Access Denied: This account does not possess administrator privileges. Your role is 'student'. Only accounts with the 'admin' role in the Supabase 'profiles' table are permitted."
          );
          setIsLoading(false);
          return;
        }

        // Inform admin context
        adminContextLogin(email, password);
        navigate('/admin', { replace: true });
      } else {
        // Offline / Demo fallback
        const result = adminContextLogin(email, password);
        if (result.success) {
          navigate('/admin', { replace: true });
        } else {
          setError(result.error);
        }
      }
    } catch (err) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@prepwise.edu');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-card">
        {/* Header */}
        <div className="admin-auth-header">
          <div className="admin-auth-icon-wrap">
            <Shield size={26} />
          </div>
          <h1 className="admin-auth-title">PrepWise Admin Portal</h1>
          <p className="admin-auth-sub">
            Academic Administration & Institutional Control Panel
          </p>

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
                Live Supabase Auth & RLS Guard Active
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

        {/* Demo Credentials Box */}
        <div className="demo-credentials-box">
          <div className="demo-credentials-top">
            <span>
              <ShieldCheck size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
              Admin Credentials {isConfigured ? '(Ensure role is set to admin in Supabase)' : 'Demo'}
            </span>
            <button
              type="button"
              className="demo-autofill-btn"
              onClick={fillDemoCredentials}
            >
              Fill Credentials
            </button>
          </div>
          <div className="demo-credentials-creds">
            Email: <strong>admin@prepwise.edu</strong> | Password: <strong>admin123</strong>
          </div>
        </div>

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
              marginBottom: '16px',
              border: '1px solid var(--color-coral-border)',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">
              Admin Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-email"
                type="email"
                className="form-input"
                style={{ paddingLeft: '34px' }}
                placeholder="admin@prepwise.edu"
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

          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">
              Admin Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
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

          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontWeight: '600',
            }}
            disabled={isLoading}
          >
            <span>{isLoading ? 'Authenticating with Supabase...' : 'Sign In to Admin Portal'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Security / Backend Notice */}
        <div className="admin-security-callout">
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
            <Info size={13} style={{ color: 'var(--color-primary)' }} />
            <strong>Production Role Enforcement:</strong>
          </div>
          Public registration automatically assigns the <code>student</code> role. To provision an administrator,
          run: <code>UPDATE profiles SET role = 'admin' WHERE email = 'your-email@prepwise.edu';</code> in your
          Supabase SQL Editor. Row Level Security policies guarantee that students cannot perform administrative writes.
        </div>

        {/* Return to student dashboard link */}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: 'var(--text-secondary)',
              fontWeight: '500',
            }}
          >
            <GraduationCap size={15} />
            <span>Return to Student Dashboard</span>
          </Link>
        </div>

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
