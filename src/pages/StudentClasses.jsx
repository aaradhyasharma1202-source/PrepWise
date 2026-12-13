import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, GraduationCap, Link2 } from 'lucide-react';
import { api } from '../lib/api';
import '../styles/teacher.css';

export default function StudentClasses() {
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadStudentWork = useCallback(async () => {
    const [studentClasses, studentAssignments] = await Promise.all([
      api.get('/student/classes'),
      api.get('/student/assignments'),
    ]);
    setClasses(studentClasses);
    setAssignments(studentAssignments);
  }, []);

  useEffect(() => {
    let active = true;
    loadStudentWork()
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadStudentWork]);

  const joinClass = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const joinedClass = await api.post('/student/classes/join', {
        joinCode: joinCode.trim().toUpperCase(),
      });
      await loadStudentWork();
      setJoinCode('');
      setMessage(`You joined ${joinedClass.name}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const markComplete = async (assignmentId) => {
    setError('');
    try {
      await api.patch(`/student/assignments/${assignmentId}/complete`, {});
      setAssignments((current) => current.map((assignment) => (
        assignment.id === assignmentId ? { ...assignment, completed: true } : assignment
      )));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="teacher-portal">
      <header className="teacher-portal-header">
        <div>
          <span className="teacher-portal-eyebrow">Learning workspace</span>
          <h1>My Classes</h1>
          <p>Join a class with a code from your teacher and view class assignments.</p>
        </div>
      </header>

      {error && <div className="teacher-message teacher-message-error" role="alert">{error}</div>}
      {message && <div className="teacher-message teacher-message-success" role="status">{message}</div>}

      <section className="teacher-panel">
        <div className="teacher-section-heading">
          <div>
            <h2>Join a class</h2>
            <p>Your teacher can share an eight-character class code.</p>
          </div>
          <Link2 size={20} aria-hidden="true" />
        </div>
        <form className="teacher-inline-form" onSubmit={joinClass}>
          <label className="visually-hidden" htmlFor="student-class-code">Class code</label>
          <input
            id="student-class-code"
            className="form-input teacher-code-input"
            value={joinCode}
            onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
            placeholder="Enter class code"
            minLength={8}
            maxLength={8}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Joining…' : 'Join class'}
          </button>
        </form>
      </section>

      {loading ? (
        <p className="teacher-empty-state">Loading your classes…</p>
      ) : (
        <div className="teacher-dashboard-grid">
          <section className="teacher-panel">
            <div className="teacher-section-heading">
              <div>
                <h2>Joined classes</h2>
                <p>{classes.length} classes</p>
              </div>
              <GraduationCap size={20} aria-hidden="true" />
            </div>
            {classes.length === 0 ? (
              <p className="teacher-empty-state">You haven’t joined a class yet.</p>
            ) : classes.map((item) => (
              <article className="teacher-assignment-card" key={item.id}>
                <strong>{item.name}</strong>
                <small>Teacher: {item.teacherName}</small>
              </article>
            ))}
          </section>

          <section className="teacher-panel">
            <div className="teacher-section-heading">
              <div>
                <h2>Assignments</h2>
                <p>{assignments.filter((item) => !item.completed).length} remaining</p>
              </div>
            </div>
            {assignments.length === 0 ? (
              <p className="teacher-empty-state">Assignments from your classes will appear here.</p>
            ) : assignments.map((assignment) => (
              <article className="teacher-assignment-card" key={assignment.id}>
                <div className="teacher-assignment-heading">
                  <strong>{assignment.title}</strong>
                  {assignment.completed && <CheckCircle2 size={17} aria-label="Completed" />}
                </div>
                <small>{assignment.className} · {assignment.teacherName}</small>
                {assignment.description && <p>{assignment.description}</p>}
                <small>{assignment.dueDate ? `Due ${assignment.dueDate}` : 'No due date'}</small>
                {!assignment.completed && (
                  <button
                    type="button"
                    className="teacher-text-button"
                    onClick={() => markComplete(assignment.id)}
                  >
                    Mark complete
                  </button>
                )}
              </article>
            ))}
          </section>
        </div>
      )}
    </main>
  );
}
