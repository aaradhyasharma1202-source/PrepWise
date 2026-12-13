import { useEffect, useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import { api } from '../../lib/api';
import '../../styles/teacher.css';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  username: '',
  password: '',
};

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/teachers')
      .then((result) => {
        if (active) setTeachers(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const createTeacher = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { teacher } = await api.post('/admin/teachers', form);
      setTeachers((current) => [teacher, ...current]);
      setForm(EMPTY_FORM);
      setMessage(`Teacher account created for ${teacher.fullName}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="teacher-portal teacher-management-page">
      <header className="teacher-portal-header">
        <div>
          <span className="teacher-portal-eyebrow">Account administration</span>
          <h1>Teacher Accounts</h1>
          <p>Only administrators can create teacher accounts.</p>
        </div>
      </header>

      {error && <div className="teacher-message teacher-message-error" role="alert">{error}</div>}
      {message && <div className="teacher-message teacher-message-success" role="status">{message}</div>}

      <div className="teacher-dashboard-grid">
        <section className="teacher-panel">
          <div className="teacher-section-heading">
            <div>
              <h2>Create a teacher account</h2>
              <p>Give the teacher their username and temporary password securely.</p>
            </div>
            <UserPlus size={20} aria-hidden="true" />
          </div>
          <form className="teacher-form-stack" onSubmit={createTeacher}>
            <label>
              <span>Full name</span>
              <input
                className="form-input"
                value={form.fullName}
                onChange={updateForm('fullName')}
                maxLength={120}
                required
              />
            </label>
            <label>
              <span>Email address</span>
              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={updateForm('email')}
                maxLength={254}
                required
              />
            </label>
            <label>
              <span>Username</span>
              <input
                className="form-input"
                autoComplete="off"
                value={form.username}
                onChange={updateForm('username')}
                maxLength={60}
                required
              />
            </label>
            <label>
              <span>Temporary password</span>
              <input
                type="password"
                className="form-input"
                autoComplete="new-password"
                value={form.password}
                onChange={updateForm('password')}
                minLength={8}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating…' : 'Create teacher'}
            </button>
          </form>
        </section>

        <section className="teacher-panel">
          <div className="teacher-section-heading">
            <div>
              <h2>Teacher directory</h2>
              <p>{teachers.length} teacher accounts</p>
            </div>
            <Users size={20} aria-hidden="true" />
          </div>
          {loading ? (
            <p className="teacher-empty-state">Loading teachers…</p>
          ) : teachers.length === 0 ? (
            <p className="teacher-empty-state">No teacher accounts have been created.</p>
          ) : (
            <div className="teacher-directory">
              {teachers.map((teacher) => (
                <article className="teacher-assignment-card" key={teacher.id}>
                  <strong>{teacher.fullName}</strong>
                  <small>{teacher.email}</small>
                  <small>Username: {teacher.username}</small>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
