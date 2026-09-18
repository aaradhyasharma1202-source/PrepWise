import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import SubjectDetail from './pages/SubjectDetail';
import Planner from './pages/Planner';
import Progress from './pages/Progress';
import FocusTimer from './components/FocusTimer';
import { ThemeProvider } from './context/ThemeContext';
import { Timer } from 'lucide-react';

export default function App() {
  const [timerOpen, setTimerOpen] = useState(false);
  const [activeTimerTopic, setActiveTimerTopic] = useState('Deep Work');

  const openTimer = (topic = 'Deep Work') => {
    setActiveTimerTopic(topic);
    setTimerOpen(true);3  };
  return (
    <ThemeProvider>
      <div className="app-layout">
        <Sidebar onOpenTimer={openTimer} />
        <Navbar onOpenTimer={openTimer} />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard onOpenTimer={openTimer} />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/subjects/:id" element={<SubjectDetail onOpenTimer={openTimer} />} />
            <Route path="/planner" element={<Planner onOpenTimer={openTimer} />} />
            <Route path="/progress" element={<Progress />} />
          </Routes>
        </main>

        {/* Floating Quick Focus Button */}
        <button
          className="floating-focus-btn"
          onClick={() => openTimer('Study Sprint')}
          title="Open Focus Timer (Pomodoro)"
        >
          <Timer size={18} />
          <span className="focus-btn-text">Focus Mode</span>
        </button>

        {/* Global Focus Timer Modal */}
        <FocusTimer
          isOpen={timerOpen}
          onClose={() => setTimerOpen(false)}
          activeTopic={activeTimerTopic}
        />
      </div>
    </ThemeProvider>
  );
}
