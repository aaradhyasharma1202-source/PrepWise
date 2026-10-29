import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  Users,
  Award,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export default function AnalyticsReports() {
  const { students, subjects, assignments, exportStudentsCSV } = useAdmin();
  const [timeframe, setTimeframe] = useState('month'); // week, month, semester, all

  // Key KPI stats computed from student dataset
  const totalStudents = students.length;
  const avgAttendance = Math.round(
    students.reduce((acc, s) => acc + (s.attendanceRate || 0), 0) / (totalStudents || 1)
  );
  const avgCgpa = (
    students.reduce((acc, s) => acc + (Number(s.cgpa) || 0), 0) / (totalStudents || 1)
  ).toFixed(2);
  const atRiskCount = students.filter(
    (s) => s.attendanceRate < 70 || Number(s.cgpa) < 2.5
  ).length;

  // Grade Distribution Counts
  const gradeDistribution = {
    gradeA: students.filter((s) => s.cgpa >= 3.7).length,
    gradeB: students.filter((s) => s.cgpa >= 3.0 && s.cgpa < 3.7).length,
    gradeC: students.filter((s) => s.cgpa >= 2.5 && s.cgpa < 3.0).length,
    gradeD: students.filter((s) => s.cgpa < 2.5).length,
  };

  // Department Attendance Breakdown
  const departments = [
    { name: 'Computer Science', attendance: 92, studentsCount: 6 },
    { name: 'Data Science', attendance: 95, studentsCount: 3 },
    { name: 'Software Engineering', attendance: 75, studentsCount: 2 },
    { name: 'Information Technology', attendance: 76, studentsCount: 2 },
  ];

  // Subject Performance Benchmarks
  const subjectBenchmarks = subjects.map((sub) => {
    // simulated pass rate and readiness
    const passRate = Math.min(
      98,
      Math.max(65, Math.round(sub.syllabusProgress * 0.4 + 55))
    );
    return {
      code: sub.code,
      name: sub.shortName || sub.name,
      syllabus: sub.syllabusProgress,
      passRate,
    };
  });

  return (
    <div className="admin-analytics-page animate-in">
      {/* Timeframe & Export Filter Bar */}
      <div className="admin-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={15} style={{ color: 'var(--text-tertiary)' }} />
          <span style={{ fontSize: 'var(--fs-xs)', fontWeight: '600' }}>Time Range:</span>
          <select
            className="admin-select-filter"
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
          >
            <option value="week">Past 7 Days</option>
            <option value="month">Past 30 Days (Current Month)</option>
            <option value="semester">Semester 4 to Date</option>
            <option value="all">Cumulative (Academic Year)</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={exportStudentsCSV}
          title="Export CSV Audit"
        >
          <Download size={15} />
          <span>Export Analytics Report</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon emerald">
              <TrendingUp size={20} />
            </div>
            <span className="admin-kpi-trend positive">+3.2% vs last term</span>
          </div>
          <span className="admin-kpi-num">{avgAttendance}%</span>
          <span className="admin-kpi-label">Institution Average Attendance</span>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon primary">
              <Award size={20} />
            </div>
            <span className="admin-kpi-trend positive">Grade B+ avg</span>
          </div>
          <span className="admin-kpi-num">{avgCgpa}</span>
          <span className="admin-kpi-label">Average Student CGPA</span>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon coral">
              <AlertTriangle size={20} />
            </div>
            <span
              className="admin-kpi-trend"
              style={{
                background: 'var(--color-coral-light)',
                color: 'var(--color-coral)',
              }}
            >
              Action required
            </span>
          </div>
          <span className="admin-kpi-num">{atRiskCount}</span>
          <span className="admin-kpi-label">Students at Academic Risk</span>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <div className="admin-kpi-icon purple">
              <CheckCircle2 size={20} />
            </div>
            <span className="admin-kpi-trend positive">91.4% passing</span>
          </div>
          <span className="admin-kpi-num">89%</span>
          <span className="admin-kpi-label">Target Exam Readiness</span>
        </div>
      </div>

      {/* Chart Grid: Department Attendance & Grade Breakdown */}
      <div className="admin-grid-equal-2col">
        {/* Department Attendance Performance */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Department Attendance Statistics</h2>
              <p>Average recorded attendance rate by academic division</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {departments.map((dept) => (
              <div key={dept.name}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  <span style={{ fontWeight: '600' }}>{dept.name}</span>
                  <span
                    style={{
                      fontWeight: '700',
                      color:
                        dept.attendance >= 90
                          ? 'var(--color-emerald)'
                          : dept.attendance >= 80
                          ? 'var(--color-primary)'
                          : 'var(--color-coral)',
                    }}
                  >
                    {dept.attendance}%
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
                      width: `${dept.attendance}%`,
                      height: '100%',
                      background:
                        dept.attendance >= 90
                          ? 'var(--color-emerald)'
                          : dept.attendance >= 80
                          ? 'var(--color-primary)'
                          : 'var(--color-coral)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Distribution Breakdown */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title-group">
              <h2>Student CGPA Distribution</h2>
              <p>Academic tier breakdown across enrolled cohort</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Grade A */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px' }}>
              <span style={{ width: '90px', fontWeight: '700', color: 'var(--color-emerald)' }}>
                Tier A (3.7+)
              </span>
              <div style={{ flex: 1, height: '10px', background: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(gradeDistribution.gradeA / totalStudents) * 100}%`,
                    height: '100%',
                    background: 'var(--color-emerald)',
                  }}
                />
              </div>
              <span style={{ width: '40px', textAlign: 'right', fontWeight: '600' }}>
                {gradeDistribution.gradeA} std
              </span>
            </div>

            {/* Grade B */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px' }}>
              <span style={{ width: '90px', fontWeight: '700', color: 'var(--color-primary)' }}>
                Tier B (3.0-3.6)
              </span>
              <div style={{ flex: 1, height: '10px', background: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(gradeDistribution.gradeB / totalStudents) * 100}%`,
                    height: '100%',
                    background: 'var(--color-primary)',
                  }}
                />
              </div>
              <span style={{ width: '40px', textAlign: 'right', fontWeight: '600' }}>
                {gradeDistribution.gradeB} std
              </span>
            </div>

            {/* Grade C */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px' }}>
              <span style={{ width: '90px', fontWeight: '700', color: 'var(--color-amber)' }}>
                Tier C (2.5-2.9)
              </span>
              <div style={{ flex: 1, height: '10px', background: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(gradeDistribution.gradeC / totalStudents) * 100}%`,
                    height: '100%',
                    background: 'var(--color-amber)',
                  }}
                />
              </div>
              <span style={{ width: '40px', textAlign: 'right', fontWeight: '600' }}>
                {gradeDistribution.gradeC} std
              </span>
            </div>

            {/* Grade D / Warning */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px' }}>
              <span style={{ width: '90px', fontWeight: '700', color: 'var(--color-coral)' }}>
                At Risk (&lt;2.5)
              </span>
              <div style={{ flex: 1, height: '10px', background: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(gradeDistribution.gradeD / totalStudents) * 100}%`,
                    height: '100%',
                    background: 'var(--color-coral)',
                  }}
                />
              </div>
              <span style={{ width: '40px', textAlign: 'right', fontWeight: '600' }}>
                {gradeDistribution.gradeD} std
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: 'auto',
              paddingTop: '16px',
              fontSize: '11px',
              color: 'var(--text-tertiary)',
            }}
          >
            Tip: Students below 2.5 CGPA receive automated revision alerts and advisor assignment.
          </div>
        </div>
      </div>

      {/* Subject-Wise Performance Benchmarks */}
      <div className="admin-card" style={{ marginTop: 'var(--sp-6)' }}>
        <div className="admin-card-header">
          <div className="admin-card-title-group">
            <h2>Subject Performance & Syllabus Readiness Index</h2>
            <p>Correlation between curriculum completion and projected examination pass rates</p>
          </div>
        </div>

        <div className="admin-table-container" style={{ border: 'none', boxShadow: 'none' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Syllabus Completion</th>
                <th>Projected Pass Rate</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {subjectBenchmarks.map((bm) => (
                <tr key={bm.code}>
                  <td>
                    <span style={{ fontWeight: '700', fontFamily: 'monospace' }}>
                      {bm.code}
                    </span>{' '}
                    - {bm.name}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div
                        style={{
                          width: '100px',
                          height: '6px',
                          background: 'var(--bg-hover)',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${bm.syllabus}%`,
                            height: '100%',
                            background: 'var(--color-primary)',
                          }}
                        />
                      </div>
                      <span style={{ fontWeight: '600' }}>{bm.syllabus}%</span>
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        fontWeight: '700',
                        color:
                          bm.passRate >= 85
                            ? 'var(--color-emerald)'
                            : bm.passRate >= 70
                            ? 'var(--color-primary)'
                            : 'var(--color-coral)',
                      }}
                    >
                      {bm.passRate}%
                    </span>
                  </td>
                  <td>
                    <span
                      className={`admin-badge ${
                        bm.passRate >= 85
                          ? 'badge-active'
                          : bm.passRate >= 70
                          ? 'badge-primary'
                          : 'badge-probation'
                      }`}
                    >
                      {bm.passRate >= 85
                        ? 'Optimal'
                        : bm.passRate >= 70
                        ? 'On Track'
                        : 'Review Required'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
