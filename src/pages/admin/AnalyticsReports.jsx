import { useEffect, useState } from 'react';
import { BookOpen, ClipboardCheck, Clock3, GraduationCap, Users } from 'lucide-react';
import { api } from '../../lib/api';

export default function AnalyticsReports() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/overview')
      .then((result) => {
        if (active) setOverview(result);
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

  if (loading) return <div className="admin-feedback">Loading live analytics…</div>;
  if (error) return <div className="admin-feedback error" role="alert">{error}</div>;

  const topicRate = overview.studentTopics
    ? Math.round((overview.completedTopics / overview.studentTopics) * 100)
    : 0;
  const assignmentRate = overview.assignmentSlots
    ? Math.round((overview.completedAssignments / overview.assignmentSlots) * 100)
    : 0;
  const metrics = [
    { label: 'Student accounts', value: overview.students, icon: Users, tone: 'primary' },
    { label: 'Teacher accounts', value: overview.teachers, icon: GraduationCap, tone: 'emerald' },
    { label: 'Student subject entries', value: overview.studentSubjects, icon: BookOpen, tone: 'cyan' },
    { label: 'Study sessions completed', value: `${overview.completedSessions} / ${overview.studySessions}`, icon: Clock3, tone: 'purple' },
    { label: 'Topic completion', value: `${topicRate}%`, icon: ClipboardCheck, tone: 'amber' },
    { label: 'Assignment completion', value: `${assignmentRate}%`, icon: ClipboardCheck, tone: 'coral' },
  ];
  const maxGradeCount = Math.max(1, ...(overview.studentsByGrade || []).map((item) => item.studentCount));

  return (
    <div className="admin-analytics-page animate-in">
      <div className="admin-card" style={{ marginBottom: 'var(--sp-6)' }}>
        <div className="admin-card-header">
          <div className="admin-card-title-group">
            <h2>Database-backed analytics</h2>
            <p>These measures are calculated from student, class, subject, session, and assignment records.</p>
          </div>
        </div>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>
          GPA, attendance, exam performance, pass rates, and predicted outcomes are not collected, so they are intentionally omitted.
        </p>
      </div>

      <div className="admin-kpi-grid">
        {metrics.map(({ label, value, icon: Icon, tone }) => (
          <article className="admin-kpi-card" key={label}>
            <div className="admin-kpi-top">
              <span className={`admin-kpi-icon ${tone}`}><Icon size={20} /></span>
            </div>
            <div className="admin-kpi-num">{value}</div>
            <div className="admin-kpi-label">{label}</div>
          </article>
        ))}
      </div>

      <div className="admin-grid-equal-2col">
        <section className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Student grade/class breakdown</h2>
              <p>Current profile values entered during student registration.</p>
            </div>
          </div>
          {(overview.studentsByGrade || []).length === 0 ? (
            <p className="admin-feedback">No student accounts to break down yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 'var(--sp-3)' }}>
              {overview.studentsByGrade.map((item) => (
                <div key={item.grade} style={{ display: 'grid', gridTemplateColumns: '120px minmax(0, 1fr) 40px', gap: 'var(--sp-3)', alignItems: 'center', fontSize: '12px' }}>
                  <span>{item.grade}</span>
                  <div style={{ height: '9px', background: 'var(--bg-hover)', borderRadius: '5px', overflow: 'hidden' }}>
                    <div style={{ width: `${(item.studentCount / maxGradeCount) * 100}%`, height: '100%', background: 'var(--color-primary)' }} />
                  </div>
                  <strong style={{ textAlign: 'right' }}>{item.studentCount}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Study sessions · last 7 days</h2>
              <p>{(overview.studyMinutes / 60).toFixed(1)} study hours recorded in total</p>
            </div>
          </div>
          {(overview.weeklyStudy || []).length === 0 ? (
            <p className="admin-feedback">No study sessions were recorded in the last 7 days.</p>
          ) : (
            <div className="admin-table-container" style={{ border: 'none', boxShadow: 'none' }}>
              <table className="admin-table">
                <thead><tr><th>Date</th><th>Sessions</th><th>Study time</th></tr></thead>
                <tbody>
                  {overview.weeklyStudy.map((day) => (
                    <tr key={day.date}>
                      <td>{new Date(`${day.date}T00:00:00`).toLocaleDateString()}</td>
                      <td>{day.sessionCount}</td>
                      <td>{(day.studyMinutes / 60).toFixed(1)} h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
