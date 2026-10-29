import { useEffect, useState } from 'react';
import {
  Plus,
  CalendarDays,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  AlertCircle,
  Database,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';

import StudyCard from '../components/StudyCard';
import {
  studySessions as fallbackSessions,
  subjects as fallbackSubjects,
  isSameDay,
} from '../data/data';
import { useAuth } from '../context/AuthContext';
import { useTaskContext } from '../context/TaskContext';
import {
  fetchTasks,
  addTaskThunk,
  toggleTaskThunk,
} from '../store/taskSlice';
import { studentService } from '../services/studentService';
import { fireCelebration } from '../utils/confetti';
import { isSupabaseConfigured } from '../lib/supabase';

// ================================================================
// 1. Zod Form Validation Schema (FEE-II Requirement)
// ================================================================
const taskFormSchema = z.object({
  subjectId: z.string().min(1, 'Please select a subject from the list'),
  topic: z
    .string()
    .min(3, 'Topic name must be at least 3 characters')
    .max(100, 'Topic name cannot exceed 100 characters'),
  date: z.string().min(1, 'Please specify a study date'),
  time: z.string().min(1, 'Please specify start time'),
  duration: z.string().min(1, 'Please select duration'),
  priority: z.enum(['High', 'Normal', 'Low']),
  notes: z.string().max(300, 'Notes cannot exceed 300 characters').optional(),
});

// Helper: Generate current week's days (Mon–Sun) based on weekOffset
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

function formatDateInput(d) {
  if (!d) return '';
  const dateObj = new Date(d);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Planner({ onOpenTimer }) {
  const { user: authUser } = useAuth();
  const isCloud = isSupabaseConfigured();
  const today = new Date();

  // -------------------------------------------------------------
  // Redux Toolkit Integration (FEE-II Requirement)
  // -------------------------------------------------------------
  const dispatch = useDispatch();
  const reduxTasks = useSelector((state) => state.tasks.items);
  const taskStatus = useSelector((state) => state.tasks.status);
  const reduxIsSaving = useSelector((state) => state.tasks.isSaving);

  // -------------------------------------------------------------
  // Context API + useReducer Integration (FEE-II Requirement)
  // -------------------------------------------------------------
  const {
    state: { selectedDate, weekOffset, filterPriority, isModalOpen },
    setSelectedDate,
    setWeekOffset,
    incrementWeek,
    decrementWeek,
    resetToToday,
    setFilterPriority,
    openModal,
    closeModal,
  } = useTaskContext();

  const weekDays = getCurrentWeek(weekOffset);
  const [subjectsList, setSubjectsList] = useState(fallbackSubjects);
  const [toastMessage, setToastMessage] = useState(null);

  // Active sessions source: prefer Redux items if populated, else fallback
  const activeSessions = reduxTasks.length > 0 ? reduxTasks : fallbackSessions;

  // -------------------------------------------------------------
  // React Hook Form + Zod Resolver (FEE-II Requirement)
  // -------------------------------------------------------------
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      subjectId: fallbackSubjects[0]?.id || '',
      topic: '',
      date: formatDateInput(selectedDate || today),
      time: '10:00',
      duration: '60',
      priority: 'Normal',
      notes: '',
    },
  });

  const watchedSubjectId = watch('subjectId');
  const selectedSubjectObj = subjectsList.find((s) => s.id === watchedSubjectId);

  // Load initial tasks via Redux Thunk and load academic subjects catalog
  useEffect(() => {
    let mounted = true;
    dispatch(fetchTasks(authUser?.id));

    async function loadCatalog() {
      try {
        const subRes = await studentService.getSubjects(authUser?.id);
        if (mounted && subRes.data && subRes.data.length > 0) {
          setSubjectsList(subRes.data);
          setValue('subjectId', subRes.data[0].id);
        }
      } catch (err) {
        console.warn('Could not load subjects catalog:', err);
      }
    }
    loadCatalog();

    return () => {
      mounted = false;
    };
  }, [dispatch, authUser?.id, setValue]);

  // Open modal with pre-filled selected date
  const handleOpenAddModal = () => {
    const defaultSubId = subjectsList.some((s) => s.id === watchedSubjectId)
      ? watchedSubjectId
      : subjectsList[0]?.id || '';
    const activeSub = subjectsList.find((s) => s.id === defaultSubId);

    reset({
      subjectId: defaultSubId,
      topic: activeSub?.topics?.[0]?.name || '',
      date: formatDateInput(selectedDate),
      time: '10:00',
      duration: '60',
      priority: 'Normal',
      notes: '',
    });
    openModal();
  };

  // Sessions for active day
  const daySessions = activeSessions
    .filter((s) => isSameDay(new Date(s.date), selectedDate))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const filteredDaySessions = daySessions.filter((s) => {
    if (filterPriority === 'All') return true;
    return s.priority === filterPriority;
  });

  const totalDurationToday = daySessions.reduce((acc, s) => acc + (s.duration || 60), 0);
  const completedTodayCount = daySessions.filter((s) => s.completed).length;

  // Toggle session complete via Redux Async Thunk
  const handleToggleComplete = async (id) => {
    const target = activeSessions.find((s) => s.id === id);
    if (!target) return;
    dispatch(toggleTaskThunk({ id, currentCompleted: target.completed }));
  };

  // Form submit handler invoked after Zod validation succeeds
  const onFormSubmit = async (formData) => {
    const subject =
      subjectsList.find((s) => s.id === formData.subjectId) || subjectsList[0];
    const subjectId = subject?.id || formData.subjectId || 'dbms';
    const subjectName = subject?.name || subject?.fullName || 'General Study';
    const subjectCode = subject?.code || 'CS301';

    // Parse date safely in local timezone
    const [hours, minutes] = (formData.time || '10:00').split(':').map(Number);
    let sessionDate;
    if (formData.date) {
      const [y, m, d] = formData.date.split('-').map(Number);
      sessionDate = new Date(y, m - 1, d, hours || 0, minutes || 0, 0, 0);
    } else {
      sessionDate = new Date(selectedDate);
      sessionDate.setHours(hours || 0, minutes || 0, 0, 0);
    }

    // Auto-navigate to the newly scheduled day
    setSelectedDate(sessionDate);
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    const sessionMidnight = new Date(sessionDate);
    sessionMidnight.setHours(0, 0, 0, 0);
    const diffDays = Math.round((sessionMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
    const offset = Math.floor((diffDays + ((todayMidnight.getDay() + 6) % 7)) / 7);
    setWeekOffset(offset);

    const newSession = {
      id: `s-${Date.now()}`,
      subjectId,
      subject: subjectName,
      subjectCode,
      topic: formData.topic.trim(),
      date: sessionDate,
      duration: parseInt(formData.duration, 10) || 60,
      priority: formData.priority,
      notes: formData.notes || '',
      completed: false,
    };

    closeModal();
    fireCelebration();

    try {
      // Dispatch Redux Toolkit Thunk
      await dispatch(addTaskThunk({ taskData: newSession, userId: authUser?.id })).unwrap();
      setToastMessage({
        type: 'success',
        text: `Task added to schedule for ${sessionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}!`,
      });
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      console.warn('Notice while saving task:', err);
      setToastMessage({
        type: 'info',
        text: 'Saved locally to browser cache (Demo Mode).',
      });
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const selectedLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="planner-page animate-in">
      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '24px',
            zIndex: 9999,
            padding: '10px 16px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-modal)',
            border: '1px solid rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            fontWeight: '600',
            background: toastMessage.type === 'error' ? '#ef4444' : '#10b981',
            color: '#fff',
            animation: 'fadeIn 0.25s ease-out',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{toastMessage.text}</span>
        </div>
      )}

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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Architecture Badge: Redux Toolkit + Context API with useReducer */}
          <div
            style={{
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-xs)',
              background: isCloud ? 'var(--color-emerald-light)' : 'var(--color-primary-light)',
              color: isCloud ? 'var(--color-emerald)' : 'var(--color-primary)',
              border: isCloud
                ? '1px solid var(--color-emerald-border)'
                : '1px solid var(--border-color)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: '600',
            }}
          >
            {isCloud ? <Database size={12} /> : <Layers size={12} />}
            <span>{isCloud ? 'Supabase Sync · Redux Store' : 'Local Demo · Redux Store'}</span>
          </div>

          <button className="btn btn-primary btn-glow" onClick={handleOpenAddModal}>
            <Plus size={16} />
            <span>Plan Study Session</span>
          </button>
        </div>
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
              onClick={decrementWeek}
              title="Previous Week"
            >
              <ChevronLeft size={16} /> Prev Week
            </button>
            {weekOffset !== 0 && (
              <button
                className="btn-week-nav current"
                onClick={resetToToday}
              >
                Today
              </button>
            )}
            <button
              className="btn-week-nav"
              onClick={incrementWeek}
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
            const countForDay = activeSessions.filter((s) => isSameDay(new Date(s.date), day)).length;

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

        {/* Priority Filter via TaskContext useReducer */}
        <div className="day-filter-tabs">
          {['All', 'High', 'Normal', 'Low'].map((p) => (
            <button
              key={p}
              className={`filter-chip ${filterPriority === p ? 'active' : ''}`}
              onClick={() => setFilterPriority(p)}
            >
              {p === 'High' ? 'High' : p === 'Normal' ? 'Normal' : p === 'Low' ? 'Low' : 'All'}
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
            onClick={handleOpenAddModal}
          >
            <Plus size={16} />
            Schedule Study Session
          </button>
        </div>
      )}

      {/* =========================================================
          Add Task / Session Modal (React Hook Form + Zod Schema)
          ========================================================= */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <CalendarDays size={20} />
              </div>
              <div>
                <h2 className="modal-title">Schedule Study Session</h2>
                <p className="modal-sub">
                  Block out dedicated time to revise specific course topics.
                </p>
              </div>
            </div>

            <form className="modal-form" onSubmit={handleSubmit(onFormSubmit)} noValidate>
              {/* Subject Select */}
              <div className="form-group">
                <label className="form-label" htmlFor="session-subject">
                  Select Subject
                </label>
                <select
                  id="session-subject"
                  className="form-select"
                  {...register('subjectId')}
                >
                  {subjectsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.fullName}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> {errors.subjectId.message}
                  </span>
                )}
              </div>

              {/* Topic Input */}
              <div className="form-group">
                <label className="form-label" htmlFor="session-topic">
                  Topic / Chapter
                </label>
                <input
                  id="session-topic"
                  className={`form-input ${errors.topic ? 'border-red-500' : ''}`}
                  type="text"
                  placeholder="e.g. Normalization / Dynamic Programming"
                  {...register('topic')}
                />
                {errors.topic && (
                  <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> {errors.topic.message}
                  </span>
                )}

                {/* Topic quick presets if available */}
                {selectedSubjectObj && selectedSubjectObj.topics?.length > 0 && (
                  <div className="topic-quick-pills">
                    <span className="quick-pill-label">Suggestions:</span>
                    {selectedSubjectObj.topics.slice(0, 4).map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        className="quick-pill-btn"
                        onClick={() => setValue('topic', t.name, { shouldValidate: true })}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-row">
                {/* Date */}
                <div className="form-group">
                  <label className="form-label" htmlFor="session-date">
                    Date
                  </label>
                  <input
                    id="session-date"
                    className="form-input"
                    type="date"
                    {...register('date')}
                  />
                  {errors.date && (
                    <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={12} /> {errors.date.message}
                    </span>
                  )}
                </div>

                {/* Start Time */}
                <div className="form-group">
                  <label className="form-label" htmlFor="session-time">
                    Start Time
                  </label>
                  <input
                    id="session-time"
                    className="form-input"
                    type="time"
                    {...register('time')}
                  />
                  {errors.time && (
                    <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={12} /> {errors.time.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                {/* Duration */}
                <div className="form-group">
                  <label className="form-label" htmlFor="session-duration">
                    Duration
                  </label>
                  <select
                    id="session-duration"
                    className="form-select"
                    {...register('duration')}
                  >
                    <option value="30">30 minutes (Sprint)</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes (1 Hour)</option>
                    <option value="90">90 minutes (Deep Work)</option>
                    <option value="120">120 minutes (2 Hours)</option>
                  </select>
                </div>

                {/* Priority */}
                <div className="form-group">
                  <label className="form-label" htmlFor="session-priority">
                    Priority Level
                  </label>
                  <select
                    id="session-priority"
                    className="form-select"
                    {...register('priority')}
                  >
                    <option value="High">High (Crucial for exam)</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low (Quick review)</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div className="form-group">
                <label className="form-label" htmlFor="session-notes">
                  Study Notes / Goals
                </label>
                <textarea
                  id="session-notes"
                  className="form-textarea"
                  placeholder="e.g. Solve 5 previous year question papers, revise formula sheet..."
                  {...register('notes')}
                />
                {errors.notes && (
                  <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> {errors.notes.message}
                  </span>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-glow"
                  disabled={isSubmitting || reduxIsSaving}
                >
                  {isSubmitting || reduxIsSaving ? 'Adding...' : 'Add to Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
