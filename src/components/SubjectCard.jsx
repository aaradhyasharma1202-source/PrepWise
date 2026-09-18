import { Link } from 'react-router-dom';
import { Calendar, Layers, ArrowRight, BookOpen } from 'lucide-react';
import ProgressBar from './ProgressBar';
import { formatDateShort, daysUntil, getSubjectProgress } from '../data/data';

const subjectColors = {
  dbms: {
    accent: '#2563eb',
    iconBg: 'rgba(37, 99, 235, 0.1)',
    iconColor: '#2563eb',
  },
  java: {
    accent: '#ea580c',
    iconBg: 'rgba(234, 88, 12, 0.1)',
    iconColor: '#ea580c',
  },
  dsa: {
    accent: '#7c3aed',
    iconBg: 'rgba(124, 58, 237, 0.1)',
    iconColor: '#7c3aed',
  },
  os: {
    accent: '#0891b2',
    iconBg: 'rgba(8, 145, 178, 0.1)',
    iconColor: '#0891b2',
  },
  cn: {
    accent: '#059669',
    iconBg: 'rgba(5, 150, 105, 0.1)',
    iconColor: '#059669',
  },
  math: {
    accent: '#db2777',
    iconBg: 'rgba(219, 39, 119, 0.1)',
    iconColor: '#db2777',
  },
};

export default function SubjectCard({ subject }) {
  const progress = getSubjectProgress(subject);
  const daysLeft = daysUntil(subject.examDate);
  const topicCount = subject.topics.length;
  const completedTopics = subject.topics.filter((t) => t.status === 'completed').length;

  const themeStyle = subjectColors[subject.id] || {
    accent: '#4f46e5',
    iconBg: 'rgba(79, 70, 229, 0.1)',
    iconColor: '#4f46e5',
  };

  let urgencyTag = 'normal';
  if (daysLeft <= 5) urgencyTag = 'urgent';
  else if (daysLeft <= 10) urgencyTag = 'soon';

  return (
    <div className="subject-card">
      <div className="subject-card-accent" style={{ background: themeStyle.accent }} />

      {/* Header */}
      <div className="subject-card-header">
        <div className="subject-card-title-group">
          <div
            className="subject-icon-box"
            style={{ background: themeStyle.iconBg, color: themeStyle.iconColor }}
          >
            <BookOpen size={18} />
          </div>
          <div>
            <div className="subject-card-title">{subject.name}</div>
            <div className="subject-card-code">{subject.code} · {subject.fullName}</div>
          </div>
        </div>

        <span className={`difficulty-tag ${subject.difficulty.toLowerCase()}`}>
          {subject.difficulty}
        </span>
      </div>

      {/* Meta */}
      <div className="subject-card-meta">
        <div className={`subject-meta-pill ${urgencyTag}`}>
          <Calendar size={13} />
          <span>Exam: {formatDateShort(subject.examDate)}</span>
          <strong className="days-left-highlight">({daysLeft}d left)</strong>
        </div>
        <div className="subject-meta-pill topics-pill">
          <Layers size={13} />
          <span>{completedTopics}/{topicCount} Topics Done</span>
        </div>
      </div>

      {/* Progress */}
      <div className="subject-card-progress">
        <ProgressBar
          label="Preparation Progress"
          value={progress}
          color={progress >= 75 ? 'green' : progress >= 40 ? 'purple' : 'coral'}
        />
      </div>

      {/* Footer */}
      <div className="subject-card-footer">
        <Link to={`/subjects/${subject.id}`} className="subject-explore-link">
          <span>Explore Syllabus & Topics</span>
          <ArrowRight size={14} className="arrow-icon" />
        </Link>
      </div>
    </div>
  );
}
