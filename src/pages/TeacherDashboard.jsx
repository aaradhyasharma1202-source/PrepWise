import { useEffect, useState } from 'react';
import { LogOut, Plus, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import '../styles/teacher.css';

export default function TeacherDashboard() {
  const { user, signOut } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [className, setClassName] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentDescription, setAssignmentDescription] = useState('');
  const [assignmentDueDate, setAssignmentDueDate] = useState('');
  const [editingAssignmentId, setEditingAssignmentId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', dueDate: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const selectedClass = classes.find((item) => String(item.id) === selectedClassId);

  useEffect(() => {
    let active = true;
    api.get('/teacher/classes')
      .then((result) => {
        if (!active) return;
        setClasses(result);
        if (result.length) setSelectedClassId(String(result[0].id));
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

  useEffect(() => {
    if (!selectedClassId) {
      setStudents([]);
      setAssignments([]);
      return undefined;
    }

    let active = true;
    setError('');
    Promise.all([
      api.get(`/teacher/classes/${selectedClassId}/students`),
      api.get(`/teacher/classes/${selectedClassId}/assignments`),
    ])
      .then(([classStudents, classAssignments]) => {
        if (!active) return;
        setStudents(classStudents);
        setAssignments(classAssignments);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [selectedClassId]);

  const createClass = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await api.post('/teacher/classes', { name: className });
      setClasses((current) => [created, ...current]);
      setSelectedClassId(String(created.id));
      setClassName('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const createAssignment = async (event) => {
    event.preventDefault();
    if (!selectedClass) return;
    setSaving(true);
    setError('');
    try {
      const created = await api.post(
        `/teacher/classes/${selectedClass.id}/assignments`,
        {
          title: assignmentTitle,
          description: assignmentDescription,
          dueDate: assignmentDueDate || null,
        }
      );
      setAssignments((current) => [created, ...current]);
      setAssignmentTitle('');
      setAssignmentDescription('');
      setAssignmentDueDate('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const refreshClassDetails = async () => {
    if (!selectedClass) return;
    try {
      const [teacherClasses, classStudents, classAssignments] = await Promise.all([
        api.get('/teacher/classes'),
        api.get(`/teacher/classes/${selectedClass.id}/students`),
        api.get(`/teacher/classes/${selectedClass.id}/assignments`),
      ]);
      setClasses(teacherClasses);
      setStudents(classStudents);
      setAssignments(classAssignments);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const beginEditAssignment = (assignment) => {
    setEditingAssignmentId(assignment.id);
    setEditForm({
      title: assignment.title,
      description: assignment.description || '',
      dueDate: assignment.dueDate || '',
    });
  };

  const saveAssignment = async (event) => {
    event.preventDefault();
    if (!selectedClass || editingAssignmentId === null) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(
        `/teacher/classes/${selectedClass.id}/assignments/${editingAssignmentId}`,
        { ...editForm, dueDate: editForm.dueDate || null }
      );
      setAssignments((current) => current.map((assignment) => (
        assignment.id === editingAssignmentId
          ? { ...assignment, ...editForm, dueDate: editForm.dueDate || null }
          : assignment
      )));
      setEditingAssignmentId(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteAssignment = async (assignment) => {
    if (!selectedClass || !window.confirm(`Delete "${assignment.title}"?`)) return;
    setError('');
    try {
      await api.delete(
        `/teacher/classes/${selectedClass.id}/assignments/${assignment.id}`
      );
      setAssignments((current) => current.filter((item) => item.id !== assignment.id));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="teacher-portal">
      <header className="teacher-portal-header">
        <div>
          <span className="teacher-portal-eyebrow">PrepWise educator workspace</span>
          <h1>Teacher Portal</h1>
          <p>Welcome, {user?.full_name || user?.username}.</p>
        </div>
        <button type="button" className="teacher-secondary-button" onClick={signOut}>
          <LogOut size={16} /> Sign out
        </button>
      </header>

      {error && <div className="teacher-message teacher-message-error" role="alert">{error}</div>}

      <section className="teacher-panel">
        <div className="teacher-section-heading">
          <div>
            <h2>Your classes</h2>
            <p>Create a class and share its join code with your students.</p>
          </div>
          <Users size={20} aria-hidden="true" />
        </div>
        <form className="teacher-inline-form" onSubmit={createClass}>
          <label className="visually-hidden" htmlFor="teacher-class-name">Class name</label>
          <input
            id="teacher-class-name"
            className="form-input"
            placeholder="e.g. Biology 10A"
            maxLength={120}
            value={className}
            onChange={(event) => setClassName(event.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={16} /> Create class
          </button>
        </form>

        {loading ? (
          <p className="teacher-empty-state">Loading your classes…</p>
        ) : classes.length === 0 ? (
          <p className="teacher-empty-state">You haven’t created a class yet.</p>
        ) : (
          <div className="teacher-class-list">
            {classes.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`teacher-class-card ${selectedClassId === String(item.id) ? 'selected' : ''}`}
                onClick={() => setSelectedClassId(String(item.id))}
              >
                <strong>{item.name}</strong>
                <span>{item.studentCount} students · join code <b>{item.joinCode}</b></span>
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedClass && (
        <div className="teacher-dashboard-grid">
          <section className="teacher-panel">
            <div className="teacher-section-heading">
              <div>
                <h2>Student progress</h2>
                <p>{selectedClass.name} · {students.length} linked students</p>
                <p>Topic and session totals reflect each student’s overall PrepWise profile.</p>
              </div>
              <button
                type="button"
                className="teacher-text-button"
                onClick={refreshClassDetails}
              >
                Refresh
              </button>
            </div>
            {students.length === 0 ? (
              <p className="teacher-empty-state">Students appear here after joining with the class code.</p>
            ) : (
              <div className="teacher-table-wrap">
                <table className="teacher-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Grade/class</th>
                      <th>Topics completed</th>
                      <th>Completed / total sessions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <strong>{student.fullName}</strong>
                          <small>{student.email || student.username}</small>
                        </td>
                        <td>{student.studentGrade || '—'}</td>
                        <td>{student.completedTopicCount} / {student.topicCount}</td>
                        <td>{student.completedSessionCount} / {student.studySessionCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="teacher-panel">
            <div className="teacher-section-heading">
              <div>
                <h2>Assignments</h2>
                <p>Create work with an optional due date.</p>
              </div>
            </div>
            <form className="teacher-form-stack" onSubmit={createAssignment}>
              <label>
                <span>Title</span>
                <input
                  className="form-input"
                  value={assignmentTitle}
                  onChange={(event) => setAssignmentTitle(event.target.value)}
                  maxLength={160}
                  required
                />
              </label>
              <label>
                <span>Description</span>
                <textarea
                  className="form-input"
                  rows={3}
                  value={assignmentDescription}
                  onChange={(event) => setAssignmentDescription(event.target.value)}
                  maxLength={2000}
                />
              </label>
              <label>
                <span>Due date</span>
                <input
                  className="form-input"
                  type="date"
                  value={assignmentDueDate}
                  onChange={(event) => setAssignmentDueDate(event.target.value)}
                />
              </label>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                Create assignment
              </button>
            </form>
            <div className="teacher-assignment-list">
              {assignments.length === 0 ? (
                <p className="teacher-empty-state">No assignments for this class yet.</p>
              ) : assignments.map((assignment) => (
                <article className="teacher-assignment-card" key={assignment.id}>
                  {editingAssignmentId === assignment.id ? (
                    <form className="teacher-form-stack" onSubmit={saveAssignment}>
                      <label>
                        <span>Title</span>
                        <input
                          className="form-input"
                          value={editForm.title}
                          onChange={(event) => setEditForm((current) => ({
                            ...current,
                            title: event.target.value,
                          }))}
                          maxLength={160}
                          required
                        />
                      </label>
                      <label>
                        <span>Description</span>
                        <textarea
                          className="form-input"
                          rows={3}
                          value={editForm.description}
                          onChange={(event) => setEditForm((current) => ({
                            ...current,
                            description: event.target.value,
                          }))}
                          maxLength={2000}
                        />
                      </label>
                      <label>
                        <span>Due date</span>
                        <input
                          className="form-input"
                          type="date"
                          value={editForm.dueDate}
                          onChange={(event) => setEditForm((current) => ({
                            ...current,
                            dueDate: event.target.value,
                          }))}
                        />
                      </label>
                      <div className="teacher-action-row">
                        <button type="submit" className="teacher-text-button" disabled={saving}>
                          Save changes
                        </button>
                        <button
                          type="button"
                          className="teacher-text-button"
                          onClick={() => setEditingAssignmentId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <strong>{assignment.title}</strong>
                      {assignment.description && <p>{assignment.description}</p>}
                      <small>
                        {assignment.dueDate ? `Due ${assignment.dueDate}` : 'No due date'}
                        {' · '}{assignment.completedCount} / {assignment.studentCount} completed
                      </small>
                      <div className="teacher-action-row">
                        <button
                          type="button"
                          className="teacher-text-button"
                          onClick={() => beginEditAssignment(assignment)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="teacher-text-button teacher-danger-button"
                          onClick={() => deleteAssignment(assignment)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
