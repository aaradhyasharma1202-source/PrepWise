import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ClipboardList, Layers, RefreshCw, Search } from 'lucide-react';
import { api } from '../../lib/api';

const tabs = [
  { id: 'subjects', label: 'Student subjects', icon: BookOpen },
  { id: 'classes', label: 'Teacher classes', icon: Layers },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
];

export default function AcademicManagement() {
  const [data, setData] = useState({ subjects: [], classes: [], assignments: [] });
  const [activeTab, setActiveTab] = useState('subjects');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      setData(await api.get('/admin/academic'));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentItems = data[activeTab] || [];
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return currentItems;
    return currentItems.filter((item) => Object.values(item)
      .some((value) => String(value ?? '').toLowerCase().includes(query)));
  }, [currentItems, search]);

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch('');
  };

  return (
    <div className="admin-academic-page animate-in">
      <div className="admin-card" style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="admin-card-header">
          <div className="admin-card-title-group">
            <h2>Academic records from MySQL</h2>
            <p>Student subjects, teacher classes, and assignments currently stored in PrepWise.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={loadData} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>
          Subjects are added to individual student profiles. Teachers manage assignments for their own classes.
          PrepWise does not currently store a central exam roster or class timetable.
        </p>
      </div>

      <div className="admin-tabs-nav">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={`admin-tab-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => changeTab(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
            <span className="admin-tab-count">{data[id]?.length || 0}</span>
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <div className="admin-toolbar-filters">
          <label style={{ position: 'relative' }}>
            <Search size={14} className="admin-search-icon" />
            <input
              type="search"
              className="admin-input-search"
              placeholder={`Search ${tabs.find((tab) => tab.id === activeTab)?.label.toLowerCase()}`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search academic records"
            />
          </label>
        </div>
        <span className="admin-badge badge-primary">Database-backed · read only</span>
      </div>

      {error && <div className="admin-feedback error" role="alert">{error}</div>}
      {loading ? (
        <div className="admin-feedback">Loading academic records…</div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            {activeTab === 'subjects' && (
              <>
                <thead>
                  <tr><th>Subject code</th><th>Subject name</th><th>Students</th><th>Topics completed</th></tr>
                </thead>
                <tbody>
                  {filteredItems.map((subject) => (
                    <tr key={`${subject.code}-${subject.name}`}>
                      <td><strong style={{ fontFamily: 'monospace' }}>{subject.code}</strong></td>
                      <td>{subject.name}</td>
                      <td>{subject.studentCount}</td>
                      <td>{subject.completedTopicCount} / {subject.topicCount}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
            {activeTab === 'classes' && (
              <>
                <thead>
                  <tr><th>Class</th><th>Teacher</th><th>Students</th><th>Assignments</th><th>Created</th></tr>
                </thead>
                <tbody>
                  {filteredItems.map((classroom) => (
                    <tr key={classroom.id}>
                      <td><strong>{classroom.name}</strong></td>
                      <td>{classroom.teacherName}</td>
                      <td>{classroom.studentCount}</td>
                      <td>{classroom.assignmentCount}</td>
                      <td>{classroom.createdAt ? new Date(classroom.createdAt).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
            {activeTab === 'assignments' && (
              <>
                <thead>
                  <tr><th>Assignment</th><th>Class</th><th>Teacher</th><th>Due date</th><th>Completed / enrolled</th></tr>
                </thead>
                <tbody>
                  {filteredItems.map((assignment) => (
                    <tr key={assignment.id}>
                      <td>
                        <strong>{assignment.title}</strong>
                        {assignment.description && (
                          <div style={{ color: 'var(--text-tertiary)', fontSize: '11px' }}>{assignment.description}</div>
                        )}
                      </td>
                      <td>{assignment.className}</td>
                      <td>{assignment.teacherName}</td>
                      <td>{assignment.dueDate || 'No due date'}</td>
                      <td>{assignment.completedCount} / {assignment.studentCount}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
            {filteredItems.length === 0 && (
              <tbody>
                <tr>
                  <td colSpan={activeTab === 'subjects' ? 4 : 5} style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: 'var(--sp-6)' }}>
                    {currentItems.length ? 'No records match this search.' : 'No records of this type are in the database yet.'}
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      )}
    </div>
  );
}
