import { useState } from 'react';
import { formatTime } from '../data/data';
import { Check, Timer, Clock } from 'lucide-react';
import { fireConfetti } from '../utils/confetti';

const subjectColorClass = {
  dbms: 'sub-solid-blue',
  java: 'sub-solid-orange',
  dsa: 'sub-solid-purple',
  os: 'sub-solid-teal',
  cn: 'sub-solid-green',
  math: 'sub-solid-pink',
};

export default function StudyCard({ session, onToggleComplete, onOpenTimer }) {
  const timeStr = formatTime(new Date(session.date));
  const colorClass = subjectColorClass[session.subjectId] || 'sub-solid-blue';

  const handleCheck = (e) => {
    e.stopPropagation();
    if (!session.completed) {
      fireConfetti({ particleCount: 35, spread: 50 });
    }
    onToggleComplete(session.id);
  };

  return (
    <div className={`session-row ${session.completed ? 'completed' : ''}`}>
      {/* Complete Checkbox */}
      <button
        className={`session-checkbox ${session.completed ? 'checked' : ''}`}
        onClick={handleCheck}
        title={session.completed ? 'Mark incomplete' : 'Mark as done!'}
        aria-label="Toggle completed"
      >
        {session.completed && <Check size={14} />}
      </button>

      {/* Time & Badge */}
      <div className="session-time-col">
        <span className="session-time-text">{timeStr}</span>
        <span className="session-duration-pill">
          <Clock size={11} /> {session.duration}m
        </span>
      </div>

      {/* Subject & Topic Details */}
      <div className="session-info">
        <div className="session-title-row">
          <span className={`session-subject-badge ${colorClass}`}>
            {session.subject}
          </span>
          <span className={`priority-pill priority-${(session.priority || 'normal').toLowerCase()}`}>
            {session.priority || 'Normal'}
          </span>
        </div>
        <div className="session-topic-title">{session.topic}</div>
        {session.notes && <div className="session-notes-hint">{session.notes}</div>}
      </div>

      {/* Quick Actions */}
      <div className="session-actions-group">
        {!session.completed && (
          <button
            className="btn-session-timer"
            onClick={() => onOpenTimer && onOpenTimer(`${session.subject} · ${session.topic}`)}
            title="Start 25m Focus Sprint"
          >
            <Timer size={13} />
            <span>Focus</span>
          </button>
        )}
        <button
          className={`btn ${session.completed ? 'btn-ghost-undo' : 'btn-check-action'}`}
          onClick={handleCheck}
        >
          {session.completed ? 'Undo' : 'Done'}
        </button>
      </div>
    </div>
  );
}
