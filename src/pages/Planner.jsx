import { useState } from 'react';
import { Plus, CalendarDays, Clock, Sparkles, Filter, CheckCircle2, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import StudyCard from '../components/StudyCard';
import {
  studySessions as initialSessions,
  subjects,
  isSameDay,
} from '../data/data';
import { fireCelebration } from '../utils/confetti';

// Generate current week's days (Mon–Sun)
function getCurrentWeek(offsetWeeks = 0) {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sun, 1 = Mon, ...
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7) + offsetWeeks * 7);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d);
  }
  return days;
}

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Planner({ onOpenTimer }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const weekDays = getCurrentWeek(weekOffset);
  const today = new Date();

  const [selectedDate, setSelectedDate] = useState(today);
  const [sessions, setSessions] = useState(initialSessions);
  const [showModal, setShowModal] = useState(false);
  const [filterPriority, setFilterPriority] = useState('All');

  const [form, setForm] = useState({
    subjectId: subjects[0]?.id || '',
    topic: '',
    date: '',
    time: '10:00',
    duration: '60',
    priority: 'Normal',
    notes: '',
  });

  // Sessions for selected day
  const daySessions = sessions
    .filter((s) => isSameDay(new Date(s.date), selectedDate))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const filteredDaySessions = daySessions.filter((s) => {
    if (filterPriority === 'All') return true;
    return s.priority === filterPriority;
  });

  const totalDurationToday = daySessions.reduce((acc, s) => acc + (s.duration || 60), 0);
  const completedTodayCount = daySessions.filter((s) => s.completed).length;

  function handleToggleComplete(id) {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubjectChange(e) {
    const subId = e.target.value;
    const selectedSub = subjects.find((s) => s.id === subId);
    setForm({
      ...form,
      subjectId: subId,
      topic: selectedSub?.topics[0]?.name || form.topic,
    });
  }

  function handleAddSession(e) {
    e.preventDefault();
    if (!form.subjectId || !form.topic.trim()) return;

    const subject = subjects.find((s) => s.id === form.subjectId);
    const sessionDate = form.date ? new Date(form.date) : new Date(selectedDate);
    const [hours, minutes] = form.time.split(':').map(Number);
    sessionDate.setHours(hours, minutes, 0, 0);

    const newSession = {
      id: `s-${Date.now()}`,
      subjectId: form.subjectId,
      subject: subject?.name || form.subjectId,
      topic: form.topic,
      date: sessionDate,
      duration: parseInt(form.duration, 10) || 60,
      priority: form.priority,
      notes: form.notes,
      completed: false,
    };

    setSessions([...sessions, newSession]);
    setForm({
      subjectId: subjects[0]?.id || '',
      topic: '',
      date: '',
      time: '10:00',
      duration: '60',
      priority: 'Normal',
      notes: '',
    });
    setShowModal(false);
    fireCelebration();
  }

  const selectedLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const selectedSubjectObj = subjects.find((s) => s.id === form.subjectId);

  return (
    <div className="planner-page animate-in">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="section-badge">
            <CalendarDays size={13} /> Weekly Study Schedule
          </div>
          <h1 className="page-title">Study Planner</h1>
          <p className="page-subtitle">
            Plan your revision slots, set daily focus goals, and master every topic.
          </p>
        </div>

        <button className="btn btn-primary btn-glow" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          <span>Plan Study Session</span>
        </button>
      </div>

      {/* Week Navigator & Day Strip */}
      <div className="planner-week-container">
        <div className="week-header-row">
          <span className="week-range-label">
            {weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} –{' '}
            {weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>

          <div className="week-nav-buttons">
            <button
              className="btn-week-nav"
              onClick={() => setWeekOffset((prev) => prev - 1)}
              title="Previous Week"
            >
              <ChevronLeft size={16} /> Prev Week
            </button>
            {weekOffset !== 0 && (
              <button
                className="btn-week-nav current"
                onClick={() => {
                  setWeekOffset(0);
                  setSelectedDate(today);
                }}
              >
                Today
              </button>
            )}
            <button
              className="btn-week-nav"
              onClick={() => setWeekOffset((prev) => prev + 1)}
              title="Next Week"
            >
              Next Week <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="day-strip">
          {weekDays.map((day, index) => {
            const isActive = isSameDay(day, selectedDate);
            const isCurrentToday = isSameDay(day, today);
            const countForDay = sessions.filter((s) => isSameDay(new Date(s.date), day)).length;

            return (
              <button
                key={index}
                className={`day-chip ${isActive ? 'active' : ''} ${isCurrentToday ? 'is-today' : ''}`}
                onClick={() => setSelectedDate(day)}
              >
                <span className="day-chip-label">{dayLabels[index]}</span>
                <span className="day-chip-date">{day.getDate()}</span>
                {countForDay > 0 && (
                  <span className="day-chip-count-pill">
                    {countForDay} {countForDay === 1 ? 'task' : 'tasks'}
                  </span>
                )}
                {isCurrentToday && !isActive && (
                  <span className="today-dot" title="Today" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Header & Summary Bar */}
      <div className="day-summary-bar">
        <div className="day-summary-left">
          <h2 className="day-summary-heading">{selectedLabel}</h2>
          <div className="day-summary-stats">
            <span>
              <Clock size={14} /> Total Time: <strong>{totalDurationToday} mins</strong>
            </span>
            <span>
              <CheckCircle2 size={14} /> Done: <strong>{completedTodayCount}/{daySessions.length}</strong>
            </span>
          </div>
        </div>

        {/* Priority Filter */}
        <div className="day-filter-tabs">
          {['All', 'High', 'Normal', 'Low'].map((p) => (
            <button
              key={p}
              className={`filter-chip ${filterPriority === p ? 'active' : ''}`}
              onClick={() => setFilterPriority(p)}
            >
              {p === 'High' ? '🔥 High' : p === 'Normal' ? '⚡ Normal' : p === 'Low' ? '🟢 Low' : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions List */}
      {filteredDaySessions.length > 0 ? (
        <div className="section-card">
          <div className="session-list-container">
            {filteredDaySessions.map((session) => (
              <StudyCard
                key={session.id}
                session={session}
                onToggleComplete={handleToggleComplete}
                onOpenTimer={onOpenTimer}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state-card">
          <div className="empty-icon-box">
            <CalendarDays size={32} />
          </div>
          <h3>No study sessions scheduled for this day</h3>
          <p>Plan out your focused study blocks to stay ahead of upcoming exams.</p>
          <button
            className="btn btn-primary btn-glow"
            style={{ marginTop: '14px' }}
            onClick={() => setShowModal(true)}
          >
            <Plus size={16} />
            Schedule Study Session
          </button>
        </div>
      )}

      {/* Add Session Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <CalendarDays size={20} />
              </div>
              <div>
                <h2 className="modal-title">Schedule Study Session</h2>
                <p className="modal-sub">Block out dedicated time to revise specific course topics.</p>
              </div>
            </div>

            <form className="modal-form" onSubmit={handleAddSession}>
              <div className="form-group">
                <label className="form-label" htmlFor="session-subject">
                  Select Subject
                </label>
                <select
                  id="session-subject"
                  className="form-select"
                  name="subjectId"
                  value={form.subjectId}
                  onChange={handleSubjectChange}
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="session-topic">
                  Topic / Chapter
                </label>
                <input
                  id="session-topic"
                  className="form-input"
                  type="text"
                  name="topic"
                  placeholder="e.g. Normalization / Dynamic Programming"
                  value={form.topic}
                  onChange={handleChange}
                  required
                />
                {/* Topic quick presets if available */}
                {selectedSubjectObj && selectedSubjectObj.topics.length > 0 && (
                  <div className="topic-quick-pills">
                    <span className="quick-pill-label">Suggestions:</span>
                    {selectedSubjectObj.topics.slice(0, 4).map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        className="quick-pill-btn"
                        onClick={() => setForm({ ...form, topic: t.name })}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="session-date">
                    Date
                  </label>
                  <input
                    id="session-date"
                    className="form-input"
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="session-time">
                    Start Time
                  </label>
                  <input
                    id="session-time"
                    className="form-input"
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="session-duration">
                    Duration
                  </label>
                  <select
                    id="session-duration"
                    className="form-select"
                    name="duration"
                    value={form.duration}
                    onChange={handleChange}
                  >
                    <option value="30">30 minutes (Sprint)</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes (1 Hour)</option>
                    <option value="90">90 minutes (Deep Work)</option>
                    <option value="120">120 minutes (2 Hours)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="session-priority">
                    Priority Level
                  </label>
                  <select
                    id="session-priority"
                    className="form-select"
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option value="High">🔥 High (Crucial for exam)</option>
                    <option value="Normal">⚡ Normal</option>
                    <option value="Low">🟢 Low (Quick review)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="session-notes">
                  Study Notes / Goals
                </label>
                <textarea
                  id="session-notes"
                  className="form-textarea"
                  name="notes"
                  placeholder="e.g. Solve 5 previous year question papers, revise formula sheet..."
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-glow">
                  Add to Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
