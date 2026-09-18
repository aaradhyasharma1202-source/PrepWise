import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, X, Sparkles, Coffee, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { fireCelebration } from '../utils/confetti';

export default function FocusTimer({ isOpen, onClose, activeTopic = 'General Study' }) {
  const [mode, setMode] = useState('pomodoro'); // pomodoro, shortBreak, longBreak
  const [customMinutes, setCustomMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const modeTimes = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  useEffect(() => {
    setTimeLeft(modeTimes[mode]);
    setIsRunning(false);
  }, [mode]);

  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      fireCelebration();
      if (soundEnabled) {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
          osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.6);
        } catch (e) {
          // Audio fallback ignored
        }
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, soundEnabled]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalDuration = modeTimes[mode];
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal focus-timer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="focus-timer-header">
          <div className="focus-timer-badge">
            <Sparkles size={14} className="sparkle-icon" /> Focus Zone
          </div>
          <div className="focus-timer-controls-top">
            <button
              className="icon-btn"
              title={soundEnabled ? 'Mute Chime' : 'Enable Chime'}
              onClick={() => setSoundEnabled(!soundEnabled)}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button className="icon-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="focus-mode-tabs">
          <button
            className={`focus-tab ${mode === 'pomodoro' ? 'active' : ''}`}
            onClick={() => setMode('pomodoro')}
          >
            <BookOpen size={14} /> Focus (25m)
          </button>
          <button
            className={`focus-tab ${mode === 'shortBreak' ? 'active' : ''}`}
            onClick={() => setMode('shortBreak')}
          >
            <Coffee size={14} /> Short Break (5m)
          </button>
          <button
            className={`focus-tab ${mode === 'longBreak' ? 'active' : ''}`}
            onClick={() => setMode('longBreak')}
          >
            <Sparkles size={14} /> Long Break (15m)
          </button>
        </div>

        <div className="focus-topic-pill">
          <span>Target:</span> <strong>{activeTopic}</strong>
        </div>

        {/* Circular Progress Gauge */}
        <div className="timer-display-container">
          <svg className="timer-svg" viewBox="0 0 200 200">
            <circle
              className="timer-circle-bg"
              cx="100"
              cy="100"
              r="85"
            />
            <circle
              className="timer-circle-progress"
              cx="100"
              cy="100"
              r="85"
              style={{
                strokeDasharray: 534,
                strokeDashoffset: 534 - (534 * progressPercent) / 100,
              }}
            />
          </svg>
          <div className="timer-text-content">
            <span className="timer-digits">{timeFormatted}</span>
            <span className="timer-status-text">
              {isRunning ? (mode === 'pomodoro' ? 'Deep Work in progress' : 'Recharging...') : 'Ready to begin'}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="timer-actions">
          <button
            className={`btn-timer-main ${isRunning ? 'running' : ''}`}
            onClick={() => setIsRunning(!isRunning)}
          >
            {isRunning ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start Session</>}
          </button>
          <button
            className="btn-timer-secondary"
            title="Reset Timer"
            onClick={() => {
              setIsRunning(false);
              setTimeLeft(modeTimes[mode]);
            }}
          >
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="focus-quote">
          “Small consistent study steps today lead to effortless exam mastery tomorrow.”
        </div>
      </div>
    </div>
  );
}
