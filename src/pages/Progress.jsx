import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import {
  getSubjectProgress,
  daysUntil,
} from '../data/data';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import {
  BarChart3,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  BookOpen,
} from 'lucide-react';

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getWeeklyHours(sessions) {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const weekEnd = new Date(monday);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const hours = Array(7).fill(0);
  sessions.forEach((session) => {
    if (!session.completed) return;
    const date = new Date(session.date);
    const dayIndex = (date.getDay() + 6) % 7;
    if (date >= monday && date < weekEnd) {
      hours[dayIndex] += (Number(session.duration) || 0) / 60;
    }
  });
  return weekdayLabels.map((day, index) => ({
    day,
    hours: Number(hours[index].toFixed(1)),
  }));
}

export default function Progress() {
  const { user: authUser } = useAuth();
  const [subjectsList, setSubjectsList] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeDayHover, setActiveDayHover] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadProgressData() {
      if (!authUser?.id) return;
      try {
        const [subRes, sessRes] = await Promise.all([
          studentService.getSubjects(authUser.id),
          studentService.getStudySessions(authUser.id),
        ]);
        if (mounted) {
          if (subRes.data) setSubjectsList(subRes.data);
          if (sessRes.data) setSessions(sessRes.data);
        }
      } catch (err) {
        console.error('Error loading progress data:', err);
        if (mounted) setLoadError(err.message);
      }
    }
    loadProgressData();
    return () => {
      mounted = false;
    };
  }, [authUser?.id]);

  // Compute live progress from subjectsList
  const topics = subjectsList.flatMap((subject) => subject.topics || []);
  const totalTopics = topics.length;
  const completedTopics = topics.filter((topic) => topic.status === 'completed').length;
  const progressPoints = topics.reduce((total, topic) => {
    if (topic.status === 'completed') return total + 1;
    if (topic.status === 'in-progress') return total + 0.5;
    return total;
  }, 0);
  const overallProgress = totalTopics > 0
    ? Math.round((progressPoints / totalTopics) * 100)
    : 0;
  const weeklyHours = getWeeklyHours(sessions);
  const maxHours = Math.max(...weeklyHours.map((d) => d.hours), 1);
  const totalHours = weeklyHours.reduce((acc, d) => acc + d.hours, 0);
  const activeDays = weeklyHours.filter((day) => day.hours > 0).length;
  const completedSessions = sessions.filter((session) => session.completed).length;

  // Find subjects that need attention (progress < 50%)
  const subjectsNeedingWork = subjectsList.filter((s) => getSubjectProgress(s) < 50);

  return (
    <div className="progress-page animate-in">
      {loadError && (
        <div role="alert" style={{ color: 'var(--color-coral)', marginBottom: '12px' }}>
          {loadError}
        </div>
      )}
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="section-badge">
            <BarChart3 size={13} /> Performance & Analytics
          </div>
          <h1 className="page-title">Preparation Progress</h1>
          <p className="page-subtitle">
            Track your study hours, syllabus completion, and exam readiness scores.
          </p>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="stats-cards-grid">
        <div className="stat-card stat-primary">
          <div className="stat-card-icon">
            <TrendingUp size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{overallProgress}%</span>
            <span className="stat-card-title">Overall Preparedness</span>
          </div>
          <div className="stat-card-bar">
            <div className="stat-card-bar-fill" style={{ width: `${overallProgress}%` }} />
          </div>
        </div>

        <div className="stat-card stat-purple">
          <div className="stat-card-icon">
            <Clock size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{totalHours} hrs</span>
            <span className="stat-card-title">Studied This Week</span>
          </div>
          <span className="stat-card-trend">Avg {(totalHours / 5).toFixed(1)}h / active day</span>
        </div>

        <div className="stat-card stat-emerald">
          <div className="stat-card-icon">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">
              {completedTopics} / {totalTopics}
            </span>
            <span className="stat-card-title">Topics Mastered</span>
          </div>
          <div className="stat-card-bar">
            <div
              className="stat-card-bar-fill emerald"
              style={{ width: `${totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="stat-card stat-amber">
          <div className="stat-card-icon">
            <Award size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{completedSessions}</span>
            <span className="stat-card-title">Sessions Completed</span>
          </div>
          <span className="stat-card-trend">{activeDays} active days this week</span>
        </div>
      </div>

      {/* Main Grid: Weekly Chart & Actionable Revision */}
      <div className="dashboard-grid-sections">
        {/* Left Column: Weekly Study Hours Chart */}
        <div className="dashboard-main-col">
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-title-wrap">
                <div className="section-icon-dot" />
                <h2 className="section-title">Weekly Study Distribution</h2>
              </div>
              <span className="section-count-badge">{totalHours} Hours Total</span>
            </div>

            <p className="section-subtext">
              Hours logged each day this week. Hover over bars for breakdown.
            </p>

            {/* Interactive Bar Chart */}
            <div className="weekly-chart">
              {weeklyHours.map((item) => {
                const heightPercent = maxHours > 0 ? (item.hours / maxHours) * 100 : 0;
                const isHovered = activeDayHover === item.day;

                return (
                  <div
                    key={item.day}
                    className={`chart-bar-container ${isHovered ? 'hovered' : ''}`}
                    onMouseEnter={() => setActiveDayHover(item.day)}
                    onMouseLeave={() => setActiveDayHover(null)}
                  >
                    <div className="chart-bar-wrapper">
                      <div className="chart-bar-column">
                        {item.hours > 0 && (
                          <span className={`chart-bar-value ${isHovered ? 'visible' : ''}`}>
                            {item.hours}h
                          </span>
                        )}
                        <div
                          className={`chart-bar ${item.hours >= 3 ? 'peak' : ''}`}
                          style={{ height: `${Math.max(heightPercent, 4)}%` }}
                        />
                      </div>
                    </div>
                    <span className="chart-bar-label">{item.day}</span>
                  </div>
                );
              })}
            </div>

            <div className="chart-footer-legend">
              <div className="legend-item">
                <span className="legend-dot normal" /> Regular Session
              </div>
              <div className="legend-item">
                <span className="legend-dot peak" /> Peak Focus (3+ hrs)
              </div>
            </div>
          </div>

          {/* Per-Subject Progress Meters */}
          <div className="section-card" style={{ marginTop: '24px' }}>
            <div className="section-card-header">
              <div className="section-title-wrap">
                <BookOpen size={18} className="text-secondary" />
                <h2 className="section-title">Readiness by Subject</h2>
              </div>
            </div>

            <div className="subject-progress-list">
              {subjectsList.map((subject) => {
                const progress = getSubjectProgress(subject);
                const daysLeft = daysUntil(subject.examDate);

                return (
                  <Link
                    to={`/subjects/${subject.id}`}
                    key={subject.id}
                    className="subject-progress-row"
                  >
                    <div className="subject-progress-info">
                      <div className="subject-progress-left">
                        <span className="subject-progress-name">{subject.name}</span>
                        <span className="subject-progress-sub">{subject.fullName}</span>
                      </div>
                      <div className="subject-progress-right">
                        <span className="subject-progress-exam-days">
                          Exam in {daysLeft}d
                        </span>
                        <span className="subject-progress-pct">{progress}%</span>
                      </div>
                    </div>
                    <ProgressBar
                      value={progress}
                      color={progress >= 75 ? 'green' : progress >= 40 ? 'purple' : 'coral'}
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Smart Study Recommendations */}
        <div className="dashboard-side-col">
          {/* Action Alert for Low Prep Subjects */}
          {subjectsNeedingWork.length > 0 && (
            <div className="smart-tip-card alert">
              <div className="smart-tip-icon">
                <AlertTriangle size={20} />
              </div>
              <div className="smart-tip-body">
                <h4>Focus Priority Recommended</h4>
                <p>
                  <strong>{subjectsNeedingWork.map((s) => s.name).join(', ')}</strong> is below 50%
                  completion. Schedule review blocks soon.
                </p>
                <Link to="/planner" className="smart-tip-btn">
                  <span>Schedule Practice</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          )}

          {/* Study Consistency Badge Card */}
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-title-wrap">
                <Award size={18} className="text-amber" />
                <h2 className="section-title">Consistency Score</h2>
              </div>
            </div>

            <div className="consistency-box">
              <div className="consistency-score-circle">
                <span className="consistency-score-num">{Math.round((activeDays / 7) * 100)}</span>
                <span className="consistency-score-lbl">Score</span>
              </div>
              <div className="consistency-text">
                <strong>Weekly Study Consistency</strong>
                <p>You completed sessions on {activeDays} out of 7 days this week.</p>
              </div>
            </div>

            <div className="study-tips-mini-list">
              <div className="mini-tip-item">
                <CheckCircle2 size={14} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                <span>Review toughest topics during morning focus slots.</span>
              </div>
              <div className="mini-tip-item">
                <Clock size={14} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                <span>Keep sessions between 45-60 mins for peak retention.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
