import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDateShort, daysUntil, getSubjectProgress } from '../data/data';

const subjectAccents = {
  dbms: '#2563eb',
  java: '#ea580c',
  dsa: '#7c3aed',
  os: '#0891b2',
  cn: '#059669',
  math: '#db2777',
};

export default function SubjectCard({ subject }) {
  const progress = getSubjectProgress(subject);
  const daysLeft = daysUntil(subject.examDate);
  const topicCount = subject.topics.length;
  const completedTopics = subject.topics.filter((t) => t.status === 'completed').length;
  const accent = subjectAccents[subject.id] || '#3b6998';

  return (
    <div className="subject-card">
      <div className="subject-card-accent" style={{ background: accent }} />

      {/* Title row */}
      <div className="subject-card-header">
        <div>
          <h3 className="subject-card-title">{subject.name}</h3>
          <span className="subject-card-code">{subject.code}</span>
        </div>
        <span className="difficulty-label">{subject.difficulty}</span>
      </div>

      {/* Metadata */}
      <div className="subject-card-meta">
        <span className="subject-meta-text">
          {formatDateShort(subject.examDate)}
          <span className={`days-count ${daysLeft <= 5 ? 'urgent' : daysLeft <= 10 ? 'soon' : ''}`}>
            {daysLeft}d left
          </span>
        </span>
        <span className="subject-meta-sep">·</span>
        <span className="subject-meta-text">{completedTopics}/{topicCount} topics</span>
      </div>

      {/* Progress */}
      <div className="subject-card-progress">
        <div className="sc-progress-track">
          <div
            className="sc-progress-fill"
            style={{ width: `${progress}%`, background: accent }}
          />
        </div>
        <span className="sc-progress-pct">{progress}%</span>
      </div>

      {/* Link */}
      <Link to={`/subjects/${subject.id}`} className="subject-view-link">
        View syllabus
        <ArrowRight size={13} className="arrow-icon" />
      </Link>
    </div>
  );
}
