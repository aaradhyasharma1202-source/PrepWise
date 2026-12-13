import { useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import SubjectDetail from './pages/SubjectDetail';
import Planner from './pages/Planner';
import Progress from './pages/Progress';
import StudentAuth from './pages/StudentAuth';
import StudentClasses from './pages/StudentClasses';
import TeacherLogin from './pages/TeacherLogin';
import TeacherDashboard from './pages/TeacherDashboard';
import FocusTimer from './components/FocusTimer';
import NotFound from './pages/NotFound';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { AdminProvider } from './context/AdminContext';
import { TaskProvider } from './context/TaskContext';
import { Provider } from 'react-redux';
import { store } from './store';
import { Timer } from 'lucide-react';
import { useAuth } from './context/AuthContext';

// Admin Components & Pages
import AdminRoute from './components/admin/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import TeacherManagement from './pages/admin/TeacherManagement';
import AcademicManagement from './pages/admin/AcademicManagement';
import AnalyticsReports from './pages/admin/AnalyticsReports';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import Footer from './components/Footer';

function StudentShell({ onOpenTimer, children }) {
  return (
    <div className="app-layout">
      <Sidebar onOpenTimer={onOpenTimer} />
      <Navbar onOpenTimer={onOpenTimer} />
      <main className="main-content">
        {children}
        <Footer onOpenTimer={onOpenTimer} />
      </main>
    </div>
  );
}

function RequireStudentAuth({ children }) {
  const { isStudent, isTeacher, isAdmin, loading } = useAuth();
  if (loading) {
    return <div style={{ padding: '32px', textAlign: 'center' }}>Connecting to PrepWise...</div>;
  }
  if (isStudent) return children;
  if (isTeacher) return <Navigate to="/teacher" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <Navigate to="/auth" replace />;
}

function RequireTeacherAuth({ children }) {
  const { isTeacher, isAdmin, loading } = useAuth();
  if (loading) {
    return <div style={{ padding: '32px', textAlign: 'center' }}>Connecting to PrepWise...</div>;
  }
  if (isTeacher) return children;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <Navigate to="/teacher/login" replace />;
}

export default function App() {
  const [timerOpen, setTimerOpen] = useState(false);
  const [activeTimerTopic, setActiveTimerTopic] = useState('Deep Work');
  const location = useLocation();

  const isStudentPortal = !location.pathname.startsWith('/admin')
    && !location.pathname.startsWith('/teacher')
    && !['/auth', '/login', '/register'].includes(location.pathname);

  const openTimer = (topic = 'Deep Work') => {
    setActiveTimerTopic(topic);
    setTimerOpen(true);
  };

  return (
    <Provider store={store}>
      <ThemeProvider>
        <AuthProvider>
          <AdminProvider>
            <TaskProvider>
              <Routes>
                {/* ================= Student Authentication ================= */}
                <Route path="/auth" element={<StudentAuth />} />
                <Route path="/login" element={<StudentAuth />} />
                <Route path="/register" element={<StudentAuth />} />
                <Route path="/teacher/login" element={<TeacherLogin />} />

                {/* ================= Student Portal Routes ================= */}
                <Route
                  path="/"
                  element={
                    <RequireStudentAuth>
                      <StudentShell onOpenTimer={openTimer}>
                        <Dashboard onOpenTimer={openTimer} />
                      </StudentShell>
                    </RequireStudentAuth>
                  }
                />
                <Route
                  path="/subjects"
                  element={
                    <RequireStudentAuth>
                      <StudentShell onOpenTimer={openTimer}>
                        <Subjects />
                      </StudentShell>
                    </RequireStudentAuth>
                  }
                />
                <Route
                  path="/subjects/:id"
                  element={
                    <RequireStudentAuth>
                      <StudentShell onOpenTimer={openTimer}>
                        <SubjectDetail onOpenTimer={openTimer} />
                      </StudentShell>
                    </RequireStudentAuth>
                  }
                />
                <Route
                  path="/planner"
                  element={
                    <RequireStudentAuth>
                      <StudentShell onOpenTimer={openTimer}>
                        <Planner onOpenTimer={openTimer} />
                      </StudentShell>
                    </RequireStudentAuth>
                  }
                />
                <Route
                  path="/progress"
                  element={
                    <RequireStudentAuth>
                      <StudentShell onOpenTimer={openTimer}>
                        <Progress />
                      </StudentShell>
                    </RequireStudentAuth>
                  }
                />
                <Route
                  path="/classes"
                  element={
                    <RequireStudentAuth>
                      <StudentShell onOpenTimer={openTimer}>
                        <StudentClasses />
                      </StudentShell>
                    </RequireStudentAuth>
                  }
                />
                <Route
                  path="/teacher"
                  element={
                    <RequireTeacherAuth>
                      <TeacherDashboard />
                    </RequireTeacherAuth>
                  }
                />
                <Route
                  path="/privacy"
                  element={
                    <StudentShell onOpenTimer={openTimer}>
                      <PrivacyPolicy />
                    </StudentShell>
                  }
                />
                <Route
                  path="/terms"
                  element={
                    <StudentShell onOpenTimer={openTimer}>
                      <TermsConditions />
                    </StudentShell>
                  }
                />

                {/* ================= Admin Portal Routes ================= */}
                {/* Public Admin Login */}
                <Route path="/admin/login" element={<AdminLogin />} />

                {/* Protected Admin Routes */}
                <Route element={<AdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/students" element={<StudentManagement />} />
                    <Route path="/admin/teachers" element={<TeacherManagement />} />
                    <Route path="/admin/academic" element={<AcademicManagement />} />
                    <Route path="/admin/analytics" element={<AnalyticsReports />} />
                  </Route>
                </Route>

                {/* ================= 404 Catch-All Route (FEE-II Requirement) ================= */}
                <Route
                  path="*"
                  element={
                    <StudentShell onOpenTimer={openTimer}>
                      <NotFound />
                    </StudentShell>
                  }
                />
              </Routes>

              {/* Floating Quick Focus Button for Students */}
              {isStudentPortal && (
                <button
                  className="floating-focus-btn"
                  onClick={() => openTimer('Study Sprint')}
                  title="Open Focus Timer (Pomodoro)"
                >
                  <Timer size={18} />
                  <span className="focus-btn-text">Focus Mode</span>
                </button>
              )}

              {/* Global Focus Timer Modal */}
              <FocusTimer
                isOpen={timerOpen}
                onClose={() => setTimerOpen(false)}
                activeTopic={activeTimerTopic}
              />
            </TaskProvider>
          </AdminProvider>
        </AuthProvider>
      </ThemeProvider>
    </Provider>
  );
}
