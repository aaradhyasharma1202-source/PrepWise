import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, GraduationCap, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/admin.css';

export default function TeacherLogin() {
  const navigate = useNavigate();
  const { signInTeacher } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signInTeacher({ username, password });
      if (!result.success) {
        setError(result.error || 'Could not sign in as a teacher.');
      } else {
        navigate('/teacher', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-page animate-in">
      <div className="admin-auth-card" style={{ maxWidth: '460px' }}>
        <div className="admin-auth-header">
          <div className="admin-auth-icon-wrap">
            <GraduationCap size={26} />
          </div>
          <h1 className="admin-auth-title">Teacher Portal</h1>
          <p className="admin-auth-sub">Sign in with the account created by your administrator.</p>
        </div>

        {error && (
          <div className="teacher-auth-error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label" htmlFor="teacher-username">Username or email</label>
            <div className="teacher-auth-input">
              <Mail size={16} aria-hidden="true" />
              <input
                id="teacher-username"
                type="text"
                className="form-input"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="teacher-password">Password</label>
            <div className="teacher-auth-input">
              <Lock size={16} aria-hidden="true" />
              <input
                id="teacher-password"
                type="password"
                className="form-input"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in to Teacher Portal'}
          </button>
        </form>

        <div className="teacher-auth-links">
          <Link to="/auth">Student login</Link>
          <Link to="/admin/login">Admin login</Link>
        </div>
      </div>
    </div>
  );
}
