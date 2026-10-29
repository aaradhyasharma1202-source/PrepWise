import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Circle,
  Loader,
  Plus,
  Timer,
  Flame,
  Calendar,
  Layers,
  CheckCircle2,
  BookOpen,
  Trash2,
} from 'lucide-react';
import ProgressBar from '../components/ProgressBar';
import {
  subjects as fallbackSubjects,
  daysUntil,
  formatDateShort,
} from '../data/data';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { fireConfetti, fireCelebration } from '../utils/confetti';

export default function SubjectDetail({ onOpenTimer }) {
  const { id } = useParams();
  const { user: authUser } = useAuth();
  const [subjectsList, setSubjectsList] = useState(fallbackSubjects);
  const subjectData = subjectsList.find((s) => s.id === id || s.code?.toLowerCase() === id?.toLowerCase());

  const [topics, setTopics] = useState(subjectData ? subjectData.topics : []);
  const [newTopicName, setNewTopicName] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, completed, in-progress, not-started

  useEffect(() => {
    let mounted = true;
    async function loadSubjectDetails() {
      if (!authUser?.id) return;
      try {
        const res = await studentService.getSubjects(authUser.id);
        if (mounted && res.data) {
          setSubjectsList(res.data);
          const found = res.data.find((s) => s.id === id || s.code?.toLowerCase() === id?.toLowerCase());
          if (found) setTopics(found.topics || []);
        }
      } catch (err) {
        console.warn('Error loading subject topics:', err);
      }
    }
    loadSubjectDetails();
    return () => {
      mounted = false;
    };
  }, [id, authUser?.id]);

  if (!subjectData) {
    return (
      <div className="animate-in">
        <Link to="/subjects" className="back-link">
          <ArrowLeft size={16} /> Back to Subjects
        </Link>
        <div className="empty-state-card">
          <h3>Subject not found</h3>
          <p>The requested subject could not be located in your syllabus.</p>
          <Link to="/subjects" className="btn btn-primary" style={{ marginTop: '12px' }}>
            View All Subjects
          </Link>
        </div>
      </div>
    );
  }

  const daysLeft = daysUntil(subjectData.examDate);
  const completedCount = topics.filter((t) => t.status === 'completed').length;
  const inProgressCount = topics.filter((t) => t.status === 'in-progress').length;
  const totalTopics = topics.length;

  const progress =
    totalTopics > 0
      ? Math.round(((completedCount + inProgressCount * 0.5) / totalTopics) * 100)
      : 0;

  async function handleToggleTopic(topicId) {
    const current = topics.find((t) => t.id === topicId);
    if (!current) return;
    const next = {
      'not-started': 'in-progress',
      'in-progress': 'completed',
      completed: 'not-started',
    };
    const nextStatus = next[current.status];
    if (nextStatus === 'completed') {
      fireConfetti({ particleCount: 40, spread: 60 });
    }

    setTopics((prev) =>
      prev.map((t) => (t.id === topicId ? { ...t, status: nextStatus } : t))
    );

    await studentService.updateTopicStatus(topicId, nextStatus);
  }

  async function handleAddTopic(e) {
    e.preventDefault();
    if (!newTopicName.trim()) return;

    const topicName = newTopicName.trim();
    const tempId = `t-${Date.now()}`;
    const newTopic = {
      id: tempId,
      name: topicName,
      status: 'not-started',
    };

    setTopics([...topics, newTopic]);
    setNewTopicName('');

    const res = await studentService.addTopic(subjectData.dbId, topicName, authUser?.id);
    if (res.data?.id) {
      setTopics((prev) =>
        prev.map((t) => (t.id === tempId ? { ...t, id: res.data.id } : t))
      );
    }
  }

  async function handleDeleteTopic(e, topicId) {
    e.stopPropagation();
    setTopics(topics.filter((t) => t.id !== topicId));
    await studentService.deleteTopic(topicId);
  }

  function handleMarkAllComplete() {
    setTopics(topics.map((t) => ({ ...t, status: 'completed' })));
    fireCelebration();
  }

  const filteredTopics = topics.filter((t) => {
    if (statusFilter === 'all') return true;
    return t.status === statusFilter;
  });

  // Status icon component
  function StatusIcon({ status }) {
    if (status === 'completed') {
      return (
        <span className="topic-status completed">
          <Check size={14} />
        </span>
      );
    }
    if (status === 'in-progress') {
      return (
        <span className="topic-status in-progress">
          <Loader size={14} />
        </span>
      );
    }
    return <span className="topic-status not-started" />;
  }

  let urgencyTag = 'normal';
  if (daysLeft <= 5) urgencyTag = 'urgent';
  else if (daysLeft <= 10) urgencyTag = 'soon';

  return (
    <div className="subject-detail-page animate-in">
      {/* Back link */}
      <Link to="/subjects" className="back-link">
        <ArrowLeft size={16} /> Back to All Subjects
      </Link>

      {/* Header Banner */}
      <div className="detail-hero-card">
        <div className="detail-hero-top">
          <div className="detail-title-group">
            <div className="detail-code-badge">{subjectData.code}</div>
            <h1 className="detail-page-title">{subjectData.name}</h1>
            <p className="detail-page-subtitle">{subjectData.fullName}</p>
          </div>

          <div className="detail-actions-group">
            <button
              className="btn btn-focus-start"
              onClick={() => onOpenTimer && onOpenTimer(`${subjectData.name} Deep Study`)}
            >
              <Timer size={16} />
              <span>Launch Focus Session</span>
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="detail-stats-strip">
          <div className="detail-stat-box">
            <span className="detail-stat-val text-primary">{daysLeft}</span>
            <span className="detail-stat-lbl">Days Until Exam</span>
          </div>
          <div className="detail-stat-box">
            <span className="detail-stat-val text-purple">{progress}%</span>
            <span className="detail-stat-lbl">Readiness Score</span>
          </div>
          <div className="detail-stat-box">
            <span className="detail-stat-val text-emerald">
              {completedCount}/{totalTopics}
            </span>
            <span className="detail-stat-lbl">Topics Mastered</span>
          </div>
          <div className="detail-stat-box">
            <span className={`difficulty-tag ${subjectData.difficulty.toLowerCase()}`}>
              {subjectData.difficulty}
            </span>
            <span className="detail-stat-lbl">Difficulty Level</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="detail-progress-wrap">
          <ProgressBar
            label="Syllabus Mastery Progress"
            value={progress}
            color={progress >= 75 ? 'green' : progress >= 40 ? 'purple' : 'coral'}
          />
        </div>
      </div>

      {/* Topics Section */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-title-wrap">
            <div className="section-icon-dot" />
            <h2 className="section-title">
              Syllabus Topics ({completedCount} of {totalTopics} completed)
            </h2>
          </div>

          <div className="topic-filter-tabs">
            <button
              className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All ({topics.length})
            </button>
            <button
              className={`filter-chip ${statusFilter === 'completed' ? 'active' : ''}`}
              onClick={() => setStatusFilter('completed')}
            >
              Done ({completedCount})
            </button>
            <button
              className={`filter-chip ${statusFilter === 'in-progress' ? 'active' : ''}`}
              onClick={() => setStatusFilter('in-progress')}
            >
              Studying ({inProgressCount})
            </button>
            <button
              className={`filter-chip ${statusFilter === 'not-started' ? 'active' : ''}`}
              onClick={() => setStatusFilter('not-started')}
            >
              To Do ({topics.filter((t) => t.status === 'not-started').length})
            </button>
          </div>
        </div>

        {/* Inline Add Topic Form */}
        <form className="inline-add-topic-form" onSubmit={handleAddTopic}>
          <input
            type="text"
            className="form-input inline-topic-input"
            placeholder="+ Add a new topic or chapter (e.g. Transactions, Practice Questions)..."
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={!newTopicName.trim()}>
            <Plus size={16} /> Add Topic
          </button>
        </form>

        {/* Topic List */}
        <div className="topic-list">
          {filteredTopics.map((topic) => (
            <div
              key={topic.id}
              className={`topic-row ${topic.status}`}
              onClick={() => handleToggleTopic(topic.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleTopic(topic.id);
                }
              }}
            >
              <StatusIcon status={topic.status} />
              <span className="topic-name">{topic.name}</span>

              <div className="topic-actions-right">
                <span className={`topic-status-label ${topic.status}`}>
                  {topic.status === 'completed'
                    ? 'Completed'
                    : topic.status === 'in-progress'
                    ? 'In Progress'
                    : 'To Do'}
                </span>
                <button
                  className="btn-topic-delete"
                  onClick={(e) => handleDeleteTopic(e, topic.id)}
                  title="Remove Topic"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {completedCount < totalTopics && (
          <div className="topic-bulk-footer">
            <button className="btn btn-secondary" onClick={handleMarkAllComplete}>
              <CheckCircle2 size={15} /> Mark Entire Syllabus Complete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
