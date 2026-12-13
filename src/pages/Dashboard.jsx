import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StudyCard from '../components/StudyCard';
import {
  getGreeting,
  daysUntil,
  formatDateShort,
} from '../data/data';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { motivationQuotes } from '../data/motivationQuotes';
import {
  Flame,
  Calendar,
  Clock,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  Timer,
  Award,
} from 'lucide-react';
import { fireCelebration } from '../utils/confetti';

export default function Dashboard({ onOpenTimer }) {
  const { user: authUser, profile } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [sessionFilter, setSessionFilter] = useState('all'); // all, pending, completed
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [actionError, setActionError] = useState('');

  const studentName =
    profile?.full_name || authUser?.name || authUser?.username || 'Student';

  // Load the student's sessions and subjects from the Java backend.
  useEffect(() => {
    let mounted = true;
    async function loadDashboardData() {
      try {
        const [sessRes, subRes] = await Promise.all([
          studentService.getStudySessions(authUser?.id),
          studentService.getSubjects(authUser?.id),
        ]);
        if (mounted) {
          if (sessRes.data) setSessions(sessRes.data);
          if (subRes.data) setSubjectsList(subRes.data);
        }
      } catch (err) {
        console.error('Dashboard data load error:', err);
        if (mounted) setActionError(err.message);
      }
    }
    loadDashboardData();
    return () => {
      mounted = false;
    };
  }, [authUser?.id]);

  const todaySessions = sessions
    .filter((s) => {
      const d = new Date(s.date);
      const today = new Date();
      return (
        d.getFullYear() === today.getFullYear() &&
        d.getMonth() === today.getMonth() &&
        d.getDate() === today.getDate()
      );
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const filteredTodaySessions = todaySessions.filter((s) => {
    if (sessionFilter === 'pending') return !s.completed;
    if (sessionFilter === 'completed') return s.completed;
    return true;
  });

  const completedTodayCount = todaySessions.filter((s) => s.completed).length;
  const nearestExam = [...subjectsList].sort(
    (a, b) => new Date(a.examDate) - new Date(b.examDate)
  )[0];
  const nearestExamDays = nearestExam ? daysUntil(nearestExam.examDate) : null;
  const topicProgress = subjectsList.reduce(
    (totals, subject) => {
      for (const topic of subject.topics || []) {
        totals.total += 1;
        if (topic.status === 'completed') totals.progress += 1;
        else if (topic.status === 'in-progress') totals.progress += 0.5;
      }
      return totals;
    },
    { total: 0, progress: 0 }
  );
  const overallProgress = topicProgress.total > 0
    ? Math.round((topicProgress.progress / topicProgress.total) * 100)
    : 0;
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const completedThisWeek = sessions.filter((session) => {
    const date = new Date(session.date);
    return session.completed && date >= weekStart && date < weekEnd;
  });
  const weeklyHours = completedThisWeek.reduce(
    (total, session) => total + (Number(session.duration) || 0) / 60,
    0
  );
  const activeDaysThisWeek = new Set(
    completedThisWeek.map((session) => new Date(session.date).toDateString())
  ).size;
  const todayCount = todaySessions.length;

  async function handleToggleComplete(id) {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;

    try {
      await studentService.toggleStudySession(id, target.completed);
      setSessions((prev) =>
        prev.map((session) => session.id === id
          ? { ...session, completed: !target.completed }
          : session)
      );
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleMarkAllDone() {
    const pendingToday = todaySessions.filter((session) => !session.completed);
    try {
      await Promise.all(pendingToday.map((session) =>
        studentService.toggleStudySession(session.id, false)
      ));
      setSessions((prev) =>
        prev.map((session) => pendingToday.some((pending) => pending.id === session.id)
          ? { ...session, completed: true }
          : session)
      );
      setActionError('');
      fireCelebration();
    } catch (err) {
      setActionError(err.message);
    }
  }

  const nextQuote = () => {
    setQuoteIdx((prev) => (prev + 1) % motivationQuotes.length);
  };

  const currentQuote = motivationQuotes[quoteIdx];
  const upcomingExams = [...subjectsList]
    .sort((a, b) => new Date(a.examDate) - new Date(b.examDate))
    .slice(0, 4);

  return (
    <div className="dashboard-page animate-in">
      {actionError && (
        <div role="alert" style={{ color: 'var(--color-coral)', marginBottom: '12px' }}>
          {actionError}
        </div>
      )}
      {/* Hero Welcome Banner */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <Calendar size={13} /> Daily Study Dashboard
          </div>
          <h1 className="hero-title">
            {getGreeting()}, {studentName}
          </h1>
          <p className="hero-subtitle">
            {todayCount > 0
              ? `You have ${todayCount} study sessions scheduled today (${completedTodayCount} completed).`
              : "No study sessions scheduled for today. Relax or plan ahead!"}
          </p>

          {/* Motivation Quote Box */}
          <div className="hero-quote-card">
            <div className="quote-body">
              <span className="quote-tag">{currentQuote.tag}</span>
              <p className="quote-text">“{currentQuote.text}”</p>
              <span className="quote-author">- {currentQuote.author}</span>
            </div>
            <button
              className="btn-quote-refresh"
              onClick={nextQuote}
              title="Get another quote"
            >
              <RefreshCw size={13} />
            </button>
          </div>
        </div>

        {/* Hero Urgency / Exam Countdown Card */}
        {nearestExam && (
          <div className="hero-exam-card">
            <div className="exam-card-badge">
              <Flame size={13} /> Nearest Exam
            </div>
            <div className="exam-card-subject">{nearestExam.name}</div>
            <div className="exam-card-name">{nearestExam.fullName}</div>
            <div className="exam-card-days-box">
              <span className="days-number">{nearestExamDays}</span>
              <span className="days-label">Days Left</span>
            </div>
            <Link to={`/subjects/${nearestExam.id}`} className="exam-card-btn">
              <span>View Topics</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-cards-grid">
        <div className="stat-card stat-primary">
          <div className="stat-card-icon">
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{completedTodayCount}/{todayCount}</span>
            <span className="stat-card-title">Today's Sessions Done</span>
          </div>
          <div className="stat-card-bar">
            <div
              className="stat-card-bar-fill"
              style={{ width: `${todayCount > 0 ? (completedTodayCount / todayCount) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="stat-card stat-purple">
          <div className="stat-card-icon">
            <Clock size={20} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{weeklyHours.toFixed(1)}h</span>
            <span className="stat-card-title">Studied This Week</span>
          </div>
          <span className="stat-card-trend">{activeDaysThisWeek} active days this week</span>
        </div>

        <div className="stat-card stat-emerald">
          <div className="stat-card-icon">
            <TrendingUp size={20} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{overallProgress}%</span>
            <span className="stat-card-title">Overall Prep Progress</span>
          </div>
          <div className="stat-card-bar">
            <div
              className="stat-card-bar-fill emerald"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        <div className="stat-card stat-amber">
          <div className="stat-card-icon">
            <Flame size={20} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-num">{activeDaysThisWeek} Days</span>
            <span className="stat-card-title">Active This Week</span>
          </div>
          <span className="stat-card-trend">Completed sessions</span>
        </div>
      </div>

      {/* Main Grid: Today's Plan & Upcoming Exams */}
      <div className="dashboard-grid-sections">
        {/* Left Column: Today's Plan */}
        <div className="dashboard-main-col">
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-title-wrap">
                <div className="section-icon-dot" />
                <h2 className="section-title">Today's Study Plan</h2>
                <span className="section-count-badge">{todaySessions.length}</span>
              </div>

              {/* Filter Tabs */}
              <div className="session-filter-group">
                <button
                  className={`filter-chip ${sessionFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setSessionFilter('all')}
                >
                  All ({todaySessions.length})
                </button>
                <button
                  className={`filter-chip ${sessionFilter === 'pending' ? 'active' : ''}`}
                  onClick={() => setSessionFilter('pending')}
                >
                  Pending ({todaySessions.filter((s) => !s.completed).length})
                </button>
                <button
                  className={`filter-chip ${sessionFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setSessionFilter('completed')}
                >
                  Done ({completedTodayCount})
                </button>
              </div>
            </div>

            {/* Session List */}
            {filteredTodaySessions.length > 0 ? (
              <div className="session-list-container">
                {filteredTodaySessions.map((session) => (
                  <StudyCard
                    key={session.id}
                    session={session}
                    onToggleComplete={handleToggleComplete}
                    onOpenTimer={onOpenTimer}
                  />
                ))}

                {completedTodayCount < todayCount && (
                  <div className="session-list-footer">
                    <button
                      className="btn-mark-all-done"
                      onClick={handleMarkAllDone}
                    >
                      <Award size={15} /> Mark All Today's Sessions Complete
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state-card">
                <div className="empty-icon-box">
                  <CheckCircle2 size={28} />
                </div>
                <h3>
                  {sessionFilter === 'pending'
                    ? 'All sessions for today are completed!'
                    : 'No sessions match this filter.'}
                </h3>
                <p>Great job staying on top of your preparation schedule.</p>
                <Link to="/planner" className="btn btn-primary" style={{ marginTop: '12px' }}>
                  Open Planner
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Exams & Quick Focus */}
        <div className="dashboard-side-col">
          {/* Quick Focus Widget */}
          <div className="focus-quick-banner">
            <div className="focus-quick-content">
              <div className="focus-quick-icon">
                <Timer size={20} />
              </div>
              <div>
                <h4>Focus Sprint</h4>
                <p>Start a 25-minute Pomodoro study block.</p>
              </div>
            </div>
            <button
              className="btn btn-focus-start"
              onClick={() => onOpenTimer && onOpenTimer('Dashboard Focus Sprint')}
            >
              Start Timer
            </button>
          </div>

          {/* Upcoming Exams List */}
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-title-wrap">
                <Calendar size={16} className="text-secondary" />
                <h2 className="section-title">Exam Schedule</h2>
              </div>
              <Link to="/subjects" className="section-header-link">
                View All
              </Link>
            </div>

            <div className="exam-cards-list">
              {upcomingExams.map((sub) => {
                const days = daysUntil(sub.examDate);
                let urgency = 'normal';
                if (days <= 5) urgency = 'urgent';
                else if (days <= 10) urgency = 'soon';

                return (
                  <Link
                    to={`/subjects/${sub.id}`}
                    key={sub.id}
                    className={`exam-item-card ${urgency}`}
                  >
                    <div className="exam-item-left">
                      <span className="exam-item-name">{sub.name}</span>
                      <span className="exam-item-full">{sub.fullName}</span>
                      <span className="exam-item-date">
                        Exam: {formatDateShort(sub.examDate)}
                      </span>
                    </div>
                    <div className="exam-item-right">
                      <div className={`countdown-tag ${urgency}`}>
                        {days}d left
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
