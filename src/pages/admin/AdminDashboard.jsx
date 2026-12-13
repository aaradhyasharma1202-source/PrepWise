import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  Layers,
  Users,
  Clock3,
} from 'lucide-react';
import { api } from '../../lib/api';

function buildWeeklyActivity(records) {
  const byDate = new Map(records.map((record) => [record.date, record]));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    return {
      date: key,
      day: date.toLocaleDateString(undefined, { weekday: 'short' }),
      studyMinutes: byDate.get(key)?.studyMinutes || 0,
    };
  });
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <p className="admin-feedback">Loading live database summary…</p>;
  }
  if (error) {
    return <div className="admin-feedback error" role="alert">{error}</div>;
  }

  const activity = buildWeeklyActivity(overview.weeklyStudy || []);
  const maxStudyMinutes = Math.max(1, ...activity.map((day) => day.studyMinutes));
  const assignmentRate = overview.assignmentSlots
    ? Math.round((overview.completedAssignments / overview.assignmentSlots) * 100)
    : 0;
  const topicRate = overview.studentTopics
    ? Math.round((overview.completedTopics / overview.studentTopics) * 100)
    : 0;
  const studyHours = (overview.studyMinutes / 60).toFixed(1);
  const cards = [
    { label: 'Student accounts', value: overview.students, icon: Users, tone: 'primary' },
    { label: 'Teacher accounts', value: overview.teachers, icon: GraduationCap, tone: 'emerald' },
    { label: 'Teacher classes', value: `${overview.classes} · ${overview.classEnrollments} enrollments`, icon: Layers, tone: 'purple' },
    { label: 'Student subject entries', value: overview.studentSubjects, icon: BookOpen, tone: 'cyan' },
    { label: 'Topics completed', value: `${overview.completedTopics} / ${overview.studentTopics} · ${topicRate}%`, icon: ClipboardList, tone: 'amber' },
    { label: 'Study sessions', value: `${overview.completedSessions} / ${overview.studySessions} completed`, icon: Clock3, tone: 'coral' },
  ];

  return (
    <div className="admin-dashboard-page animate-in">
      <section className="admin-card" style={{ marginBottom: 'var(--sp-6)' }}>
        <div className="admin-card-header">
          <div className="admin-card-title-group">
            <h2>Live PrepWise overview</h2>
            <p>Counts below are read from the Java backend and MySQL database.</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-2)' }}>
            <Link to="/admin/teachers" className="btn btn-primary">Manage teachers</Link>
            <Link to="/admin/students" className="btn btn-secondary">View students</Link>
          </div>
        </div>
      </section>

      <div className="admin-kpi-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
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
              <h2>Study time · last 7 days</h2>
              <p>{studyHours} total hours recorded across student accounts</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '12px', alignItems: 'end', minHeight: '150px' }}>
            {activity.map((day) => (
              <div key={day.date} style={{ textAlign: 'center', display: 'grid', gap: '8px', alignItems: 'end' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {day.studyMinutes ? `${(day.studyMinutes / 60).toFixed(1)}h` : '—'}
                </span>
                <div
                  title={`${day.studyMinutes} minutes`}
                  style={{
                    height: `${Math.max(4, (day.studyMinutes / maxStudyMinutes) * 105)}px`,
                    background: 'var(--color-primary)',
                    borderRadius: '5px 5px 0 0',
                    opacity: day.studyMinutes ? 1 : 0.25,
                  }}
                />
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{day.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Assignment completion</h2>
              <p>Completed student assignments compared with available class assignments.</p>
            </div>
          </div>
          <div className="admin-kpi-num">{assignmentRate}%</div>
          <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--sp-2)' }}>
            {overview.completedAssignments} completions across {overview.assignmentSlots} student-assignment places
            ({overview.assignments} assignments total).
          </p>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '12px', marginTop: 'auto', paddingTop: 'var(--sp-4)' }}>
            Attendance, exam results, and GPA are not collected by the current database, so they are not reported here.
          </p>
        </section>
      </div>
    </div>
  );
}
