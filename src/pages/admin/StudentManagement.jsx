import { useEffect, useMemo, useState } from 'react';
import { Download, RefreshCw, Search } from 'lucide-react';
import { api } from '../../lib/api';

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      setStudents(await api.get('/admin/students'));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const grades = useMemo(
    () => [...new Set(students.map((student) => student.studentGrade).filter(Boolean))].sort(),
    [students]
  );
  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesSearch = !query || [
        student.fullName,
        student.username,
        student.email,
      ].some((value) => value?.toLowerCase().includes(query));
      const matchesGrade = gradeFilter === 'all' || student.studentGrade === gradeFilter;
      return matchesSearch && matchesGrade;
    });
  }, [students, search, gradeFilter]);

  const exportCsv = () => {
    const headings = [
      'Name', 'Username', 'Email', 'Grade/class', 'Classes', 'Subjects',
      'Topics completed', 'Total topics', 'Completed sessions', 'Total sessions',
      'Study minutes', 'Account created',
    ];
    const rows = filteredStudents.map((student) => [
      student.fullName,
      student.username,
      student.email,
      student.studentGrade,
      student.classCount,
      student.subjectCount,
      student.completedTopicCount,
      student.topicCount,
      student.completedSessionCount,
      student.sessionCount,
      student.studyMinutes,
      student.createdAt,
    ]);
    const csv = [headings, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'prepwise-students.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-student-page animate-in">
      <div className="admin-toolbar">
        <div className="admin-toolbar-filters">
          <label style={{ position: 'relative' }}>
            <Search size={14} className="admin-search-icon" />
            <input
              className="admin-input-search"
              type="search"
              placeholder="Search name, username, or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search students"
            />
          </label>
          <select
            className="admin-select-filter"
            value={gradeFilter}
            onChange={(event) => setGradeFilter(event.target.value)}
            aria-label="Filter by grade or class"
          >
            <option value="all">All grades/classes</option>
            {grades.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
          <span className="admin-badge badge-primary">MySQL records · read only</span>
          <button type="button" className="btn btn-secondary" onClick={loadStudents} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={exportCsv} disabled={!filteredStudents.length}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {error && <div className="admin-feedback error" role="alert">{error}</div>}
      {loading ? (
        <div className="admin-feedback">Loading student accounts from MySQL…</div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Grade/class</th>
                <th>Classes</th>
                <th>Subjects</th>
                <th>Topics completed</th>
                <th>Completed / total sessions</th>
                <th>Study time</th>
                <th>Account created</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <strong>{student.fullName || student.username}</strong>
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '11px' }}>
                      @{student.username} · {student.email}
                    </div>
                  </td>
                  <td>{student.studentGrade || 'Not provided'}</td>
                  <td>{student.classCount}</td>
                  <td>{student.subjectCount}</td>
                  <td>{student.completedTopicCount} / {student.topicCount}</td>
                  <td>{student.completedSessionCount} / {student.sessionCount}</td>
                  <td>{(student.studyMinutes / 60).toFixed(1)} h</td>
                  <td>{formatDate(student.createdAt)}</td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: 'var(--sp-6)' }}>
                    {students.length ? 'No students match these filters.' : 'No student accounts are in the database yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p style={{ color: 'var(--text-tertiary)', fontSize: '12px', marginTop: 'var(--sp-3)' }}>
        Student accounts are created through student registration. Attendance, GPA, department, and enrollment IDs are not stored in the current database.
      </p>
    </div>
  );
}
