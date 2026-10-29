import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  BookOpen,
  FileText,
  Calendar,
  TrendingUp,
  ArrowRight,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export default function AdminDashboard() {
  const { students, subjects, assignments, exams, activityLogs } = useAdmin();

  // Metrics
  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.status === 'Active').length;
  const probationStudents = students.filter((s) => s.status === 'Probation').length;
  const totalSubjects = subjects.length;
  const totalAssignments = assignments.length;
  const upcomingExams = exams.filter((e) => e.status === 'Upcoming').length;

  const avgAttendance = Math.round(
    students.reduce((acc, s) => acc + (s.attendanceRate || 0), 0) / (totalStudents || 1)
  );

  const avgSyllabus = Math.round(
    subjects.reduce((acc, s) => acc + (s.syllabusProgress || 0), 0) / (totalSubjects || 1)
  );

  // Student activity data (simulated weekly hours for the institutional aggregate)
  const weeklyActivity = [
    { day: 'Mon', hours: 142, activeUsers: 88 },
    { day: 'Tue', hours: 178, activeUsers: 104 },
    { day: 'Wed', hours: 165, activeUsers: 95 },
    { day: 'Thu', hours: 192, activeUsers: 112 },
    { day: 'Fri', hours: 215, activeUsers: 121 },
    { day: 'Sat', hours: 85, activeUsers: 54 },
    { day: 'Sun', hours: 62, activeUsers: 41 },
  ];
  const maxWeeklyHours = Math.max(...weeklyActivity.map((w) => w.hours));

  // Assignment submissions total vs capacity
  const totalSubmissions = assignments.reduce((acc, a) => acc + (a.submissionsCount || 0), 0);
  const totalSubmissionsCapacity = assignments.reduce((acc, a) => acc + (a.totalStudents || 0), 0);
  const assignmentCompletionRate = Math.round(
    (totalSubmissions / (totalSubmissionsCapacity || 1)) * 100
  );

  return (
    <div className="admin-dashboard-page animate-in">
      {/* Welcome Banner */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--sp-5) var(--sp-6)',
          marginBottom: 'var(--sp-6)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--sp-4)',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              color: 'var(--color-primary)',
              letterSpacing: '0.04em',
              marginBottom: '4px',
            }}
          >
            <GraduationCap size={13} /> Institutional Overview
          </div>
          <h2 style={{ fontSize: 'var(--fs-xl)', fontWeight: '800' }}>
            Academic Command Center
          </h2>
          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Monitoring {totalStudents} enrolled students across {totalSubjects} courses. Semester 4 in progress.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Link to="/admin/students" className="btn btn-primary">
            <Plus size={16} />
            <span>Add Student</span>
          </Link>
          <Link to="/admin/academic" className="btn btn-secondary">
            <BookOpen size={16} />
            <span>Manage Courses</span>
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="admin-kpi-grid">
        {/* Total Students */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon primary">
              <Users size={20} />
            </div>
            <span className="admin-kpi-trend positive">+12% this term</span>
          </div>
          <span className="admin-kpi-num">{totalStudents}</span>
          <span className="admin-kpi-label">Total Enrolled Students</span>
        </div>

        {/* Active Users */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon emerald">
              <UserCheck size={20} />
            </div>
            <span className="admin-kpi-trend positive">
              {Math.round((activeStudents / totalStudents) * 100)}% active
            </span>
          </div>
          <span className="admin-kpi-num">{activeStudents}</span>
          <span className="admin-kpi-label">Active Students Today</span>
        </div>

        {/* Subjects & Courses */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon purple">
              <BookOpen size={20} />
            </div>
            <span className="admin-kpi-trend neutral">{avgSyllabus}% syllabus avg</span>
          </div>
          <span className="admin-kpi-num">{totalSubjects}</span>
          <span className="admin-kpi-label">Active Academic Subjects</span>
        </div>

        {/* Assignments */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon amber">
              <FileText size={20} />
            </div>
            <span className="admin-kpi-trend positive">{assignmentCompletionRate}% completed</span>
          </div>
          <span className="admin-kpi-num">{totalAssignments}</span>
          <span className="admin-kpi-label">Assignments Published</span>
        </div>

        {/* Upcoming Exams */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon coral">
              <Calendar size={20} />
            </div>
            <span className="admin-kpi-trend neutral">Next in 6 days</span>
          </div>
          <span className="admin-kpi-num">{upcomingExams}</span>
          <span className="admin-kpi-label">Upcoming Scheduled Exams</span>
        </div>

        {/* Average Attendance */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon cyan">
              <TrendingUp size={20} />
            </div>
            {probationStudents > 0 ? (
              <span className="admin-kpi-trend" style={{ background: 'var(--color-coral-light)', color: 'var(--color-coral)' }}>
                {probationStudents} on probation
              </span>
            ) : (
              <span className="admin-kpi-trend positive">High parity</span>
            )}
          </div>
          <span className="admin-kpi-num">{avgAttendance}%</span>
          <span className="admin-kpi-label">Average Student Attendance</span>
        </div>
      </div>

      {/* Grid: Activity Chart & Assignment Stats */}
      <div className="admin-grid-2col">
        {/* Student Activity Chart */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Weekly Student Study & System Activity</h2>
              <p>Total cumulative study hours logged per day across all active students</p>
            </div>
            <span className="admin-badge badge-primary">
              <Clock size={12} /> Live Aggregation
            </span>
          </div>

          <div className="admin-chart-box">
            <div className="admin-bar-chart">
              {weeklyActivity.map((item) => {
                const heightPct = Math.round((item.hours / maxWeeklyHours) * 100);
                return (
                  <div key={item.day} className="admin-bar-col">
                    <span className="admin-bar-val">{item.hours}h</span>
                    <div
                      className="admin-bar-pillar"
                      style={{ height: `${heightPct}%` }}
                      title={`${item.day}: ${item.hours} study hours (${item.activeUsers} active students)`}
                    />
                    <span className="admin-bar-label">{item.day}</span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: 'var(--text-tertiary)',
                paddingTop: '8px',
              }}
            >
              <span>Peak Day: Friday (215 hours logged)</span>
              <span>Total Weekly: {weeklyActivity.reduce((a, b) => a + b.hours, 0)} hours</span>
            </div>
          </div>
        </div>

        {/* Assignment & Syllabus Completion Card */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Submission & Completion</h2>
              <p>Overall assignment return rate and readiness</p>
            </div>
          </div>

          {/* Progress Meter */}
          <div style={{ marginBottom: 'var(--sp-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: '600' }}>Overall Submission Rate</span>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: '700', color: 'var(--color-primary)' }}>
                {assignmentCompletionRate}%
              </span>
            </div>
            <div
              style={{
                height: '8px',
                background: 'var(--bg-hover)',
                borderRadius: 'var(--radius-xs)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${assignmentCompletionRate}%`,
                  height: '100%',
                  background: 'var(--color-primary)',
                  borderRadius: 'var(--radius-xs)',
                }}
              />
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px', display: 'block' }}>
              {totalSubmissions} submitted out of {totalSubmissionsCapacity} student slots
            </span>
          </div>

          {/* Course Syllabus Progress mini-list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
              Subject Syllabus Coverage
            </span>
            {subjects.slice(0, 4).map((sub) => (
              <div key={sub.id} style={{ fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span style={{ fontWeight: '600' }}>{sub.code} · {sub.shortName}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{sub.syllabusProgress}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--bg-hover)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${sub.syllabusProgress}%`,
                      height: '100%',
                      background:
                        sub.syllabusProgress > 70
                          ? 'var(--color-emerald)'
                          : sub.syllabusProgress > 50
                          ? 'var(--color-primary)'
                          : 'var(--color-amber)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/admin/academic"
            style={{
              marginTop: 'auto',
              paddingTop: '16px',
              fontSize: '12px',
              fontWeight: '600',
              color: 'var(--color-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>View all course curricula</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Grid: Recent Activity Feed & Upcoming Exams */}
      <div className="admin-grid-equal-2col">
        {/* Recent Activity Feed */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Recent Institutional Activity</h2>
              <p>Audit trail of registrations, submissions, and administrative changes</p>
            </div>
          </div>

          <div className="admin-activity-list">
            {activityLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="admin-activity-item">
                <div
                  className="admin-activity-icon"
                  style={{
                    background:
                      log.type === 'submission'
                        ? 'var(--color-emerald-light)'
                        : log.type === 'exam'
                        ? 'var(--color-coral-light)'
                        : 'var(--color-primary-light)',
                    color:
                      log.type === 'submission'
                        ? 'var(--color-emerald)'
                        : log.type === 'exam'
                        ? 'var(--color-coral)'
                        : 'var(--color-primary)',
                  }}
                >
                  {log.type === 'submission' ? (
                    <CheckCircle2 size={16} />
                  ) : log.type === 'exam' ? (
                    <Calendar size={16} />
                  ) : (
                    <Clock size={16} />
                  )}
                </div>
                <div className="admin-activity-details">
                  <div className="admin-activity-title-row">
                    <span className="admin-activity-title">{log.title}</span>
                    <span className="admin-activity-time">{log.time}</span>
                  </div>
                  <p className="admin-activity-desc">{log.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scheduled Exams / Academic Timeline */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Upcoming Examination Roster</h2>
              <p>Next exams scheduled across campus halls</p>
            </div>
            <Link
              to="/admin/academic"
              style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-primary)' }}
            >
              Manage
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {exams.slice(0, 4).map((ex) => (
              <div
                key={ex.id}
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--sp-2)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: '700', fontSize: 'var(--fs-xs)' }}>
                      {ex.subjectCode} · {ex.type}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                    {ex.venue} | {ex.time}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '11px',
                      fontWeight: '700',
                      color: 'var(--color-primary)',
                    }}
                  >
                    {new Date(ex.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                    {ex.registeredStudents} students
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
