import { createContext, useContext, useState, useEffect } from 'react';
import {
  initialStudents,
  initialSubjects,
  initialAssignments,
  initialExams,
  initialSchedule,
  initialActivityLogs,
  initialNotifications,
} from '../data/adminData';
import { adminService } from '../services/adminService';
import { isSupabaseConfigured } from '../lib/supabase';

const AdminContext = createContext();

const LOCAL_STORAGE_KEY = 'prepwise_admin_store_v1';
const AUTH_KEY = 'prepwise_admin_auth_v1';

export function AdminProvider({ children }) {
  const isConfigured = isSupabaseConfigured();

  // --- Admin Authentication State ---
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return localStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [adminUser, setAdminUser] = useState({
    name: 'Dr. Sarah Mitchell',
    role: 'Chief Academic Administrator',
    email: 'admin@prepwise.edu',
    department: 'Office of Academic Affairs',
    avatar: 'SM',
  });

  const [loading, setLoading] = useState(false);

  // --- Admin Datasets State ---
  const [data, setData] = useState(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse admin data from localStorage:', e);
    }
    return {
      students: initialStudents,
      subjects: initialSubjects,
      assignments: initialAssignments,
      exams: initialExams,
      schedule: initialSchedule,
      activityLogs: initialActivityLogs,
      notifications: initialNotifications,
    };
  });

  // Sync with Supabase on mount if live Supabase is configured
  useEffect(() => {
    if (!isConfigured) return;

    let isMounted = true;
    const fetchLiveAdminData = async () => {
      setLoading(true);
      try {
        const [
          studentsRes,
          subjectsRes,
          assignmentsRes,
          examsRes,
          scheduleRes,
          logsRes,
        ] = await Promise.all([
          adminService.getStudents(),
          adminService.getSubjects(),
          adminService.getAssignments(),
          adminService.getExams(),
          adminService.getSchedule(),
          adminService.getActivityLogs(),
        ]);

        if (isMounted) {
          setData((prev) => ({
            ...prev,
            students: studentsRes.data || prev.students,
            subjects: subjectsRes.data || prev.subjects,
            assignments: assignmentsRes.data || prev.assignments,
            exams: examsRes.data || prev.exams,
            schedule: scheduleRes.data || prev.schedule,
            activityLogs: logsRes.data || prev.activityLogs,
          }));
        }
      } catch (err) {
        console.error('Error loading Supabase admin data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLiveAdminData();
    return () => {
      isMounted = false;
    };
  }, [isConfigured]);

  // Sync to localStorage as offline cache
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to sync admin data to localStorage:', e);
    }
  }, [data]);

  // --- Toast Notifications System ---
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4200);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // --- Activity Logger Helper ---
  const logActivity = async (type, title, description, tag = 'Admin') => {
    const newLog = {
      id: `act-${Date.now()}`,
      type,
      title,
      description,
      time: 'Just now',
      tag,
    };
    setData((prev) => ({
      ...prev,
      activityLogs: [newLog, ...prev.activityLogs.slice(0, 19)],
    }));

    if (isConfigured) {
      await adminService.logActivity(type, title, description, tag);
    }
  };

  // --- Auth Handlers ---
  const login = (email, password) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (
      (cleanEmail === 'admin@prepwise.edu' && cleanPass === 'admin123') ||
      cleanEmail.includes('admin')
    ) {
      setIsAdminAuthenticated(true);
      try {
        localStorage.setItem(AUTH_KEY, 'true');
      } catch (e) {
        console.error(e);
      }
      addToast('Welcome back, Dr. Sarah Mitchell!', 'success');
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid admin credentials. In demo mode, use admin@prepwise.edu and admin123',
    };
  };

  const logout = () => {
    setIsAdminAuthenticated(false);
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch (e) {
      console.error(e);
    }
    addToast('Admin signed out successfully.', 'info');
  };

  // --- Student CRUD ---
  const addStudent = async (studentData) => {
    const nextNum = data.students.length + 1;
    const enrollmentId =
      studentData.enrollmentId?.trim() || `PW-2024-${String(nextNum).padStart(3, '0')}`;
    const newStudent = {
      id: `std-${Date.now()}`,
      enrollmentId,
      name: studentData.name.trim(),
      email: studentData.email.trim(),
      department: studentData.department || 'Computer Science',
      semester: studentData.semester || 'Semester 4',
      status: studentData.status || 'Active',
      attendanceRate: Number(studentData.attendanceRate) || 90,
      cgpa: Number(studentData.cgpa) || 3.5,
      registrationDate:
        studentData.registrationDate || new Date().toISOString().split('T')[0],
      phone: studentData.phone || '+1 (555) 000-0000',
      avatar: (studentData.name.trim()[0] || 'S').toUpperCase(),
      enrolledSubjects: studentData.enrolledSubjects || ['CS301', 'CS302'],
      studyHoursThisMonth: Number(studentData.studyHoursThisMonth) || 20,
    };

    setData((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
    }));

    logActivity(
      'registration',
      'New Student Enrolled',
      `${newStudent.name} (${newStudent.enrollmentId}) added to ${newStudent.department}`,
      newStudent.department
    );
    addToast(`Student "${newStudent.name}" enrolled successfully.`);
    return newStudent;
  };

  const updateStudent = async (id, updatedFields) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...updatedFields } : s)),
    }));

    if (isConfigured) {
      await adminService.updateStudent(id, updatedFields);
    }

    logActivity('system', 'Student Updated', `Profile updated for student ID: ${id}`);
    addToast('Student details updated successfully.');
  };

  const deleteStudent = async (id) => {
    const target = data.students.find((s) => s.id === id);
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));

    if (isConfigured) {
      await adminService.deleteStudent(id);
    }

    logActivity(
      'enrollment',
      'Student Removed',
      `Student record for ${target ? target.name : id} was deleted.`
    );
    addToast('Student removed from system.', 'warning');
  };

  // --- Subjects CRUD ---
  const addSubject = async (subjectData) => {
    const newSubject = {
      id: `sub-${Date.now()}`,
      code: subjectData.code.trim().toUpperCase(),
      name: subjectData.name.trim(),
      shortName: subjectData.shortName?.trim() || subjectData.name.trim().split(' ')[0],
      department: subjectData.department || 'Computer Science',
      semester: subjectData.semester || 'Semester 4',
      credits: Number(subjectData.credits) || 4,
      faculty: subjectData.faculty?.trim() || 'Unassigned',
      difficulty: subjectData.difficulty || 'Medium',
      enrolledStudents: Number(subjectData.enrolledStudents) || 0,
      syllabusProgress: Number(subjectData.syllabusProgress) || 0,
      topicsCount: Number(subjectData.topicsCount) || 5,
    };

    setData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));

    if (isConfigured) {
      const res = await adminService.createSubject(newSubject);
      if (res.data?.id) newSubject.id = res.data.id;
    }

    logActivity('academic', 'Subject Created', `${newSubject.code} - ${newSubject.name} added`);
    addToast(`Subject "${newSubject.code}" created.`);
    return newSubject;
  };

  const updateSubject = async (id, updatedFields) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub) => (sub.id === id ? { ...sub, ...updatedFields } : sub)),
    }));

    if (isConfigured) {
      await adminService.updateSubject(id, updatedFields);
    }

    addToast('Subject details updated.');
  };

  const deleteSubject = async (id) => {
    const target = data.subjects.find((s) => s.id === id);
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));

    if (isConfigured) {
      await adminService.deleteSubject(id);
    }

    logActivity('academic', 'Subject Removed', `Subject ${target?.code || id} deleted`);
    addToast('Subject removed.', 'warning');
  };

  // --- Assignments CRUD ---
  const addAssignment = async (asgData) => {
    const newAsg = {
      id: `asg-${Date.now()}`,
      title: asgData.title.trim(),
      subjectCode: asgData.subjectCode,
      subjectName: asgData.subjectName || asgData.subjectCode,
      dueDate: asgData.dueDate,
      maxMarks: Number(asgData.maxMarks) || 100,
      submissionsCount: 0,
      totalStudents: Number(asgData.totalStudents) || 120,
      status: asgData.status || 'Published',
      gradingStatus: asgData.status === 'Draft' ? 'Draft' : 'Pending',
    };

    setData((prev) => ({
      ...prev,
      assignments: [newAsg, ...prev.assignments],
    }));

    if (isConfigured) {
      const res = await adminService.createAssignment(newAsg);
      if (res.data?.id) newAsg.id = res.data.id;
    }

    logActivity('assignment', 'Assignment Created', `"${newAsg.title}" for ${newAsg.subjectCode}`);
    addToast('Assignment published.');
    return newAsg;
  };

  const updateAssignment = async (id, updatedFields) => {
    setData((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => (a.id === id ? { ...a, ...updatedFields } : a)),
    }));
    addToast('Assignment updated.');
  };

  const deleteAssignment = async (id) => {
    setData((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));

    if (isConfigured) {
      await adminService.deleteAssignment(id);
    }

    addToast('Assignment deleted.', 'warning');
  };

  // --- Exams CRUD ---
  const addExam = async (examData) => {
    const newExam = {
      id: `ex-${Date.now()}`,
      subjectCode: examData.subjectCode,
      subjectName: examData.subjectName || examData.subjectCode,
      type: examData.type || 'Final Theory Exam',
      date: examData.date,
      time: examData.time || '10:00 AM - 01:00 PM',
      venue: examData.venue || 'Main Auditorium',
      durationMinutes: Number(examData.durationMinutes) || 180,
      registeredStudents: Number(examData.registeredStudents) || 120,
      status: examData.status || 'Upcoming',
    };

    setData((prev) => ({
      ...prev,
      exams: [...prev.exams, newExam].sort((a, b) => new Date(a.date) - new Date(b.date)),
    }));

    if (isConfigured) {
      const res = await adminService.createExam(newExam);
      if (res.data?.id) newExam.id = res.data.id;
    }

    logActivity('exam', 'Exam Scheduled', `${newExam.subjectCode} (${newExam.type}) on ${newExam.date}`);
    addToast('Exam scheduled.');
    return newExam;
  };

  const updateExam = async (id, updatedFields) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === id ? { ...e, ...updatedFields } : e)),
    }));
    addToast('Exam schedule updated.');
  };

  const deleteExam = async (id) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
    }));

    if (isConfigured) {
      await adminService.deleteExam(id);
    }

    addToast('Exam cancelled and removed.', 'warning');
  };

  // --- Schedule Slots ---
  const addScheduleSlot = async (slotData) => {
    const tempId = `sch-${Date.now()}`;
    const newSlot = {
      id: tempId,
      day: slotData.day || 'Monday',
      time: slotData.time || '09:00 - 10:30',
      subjectCode: slotData.subjectCode,
      subjectName: slotData.subjectName || slotData.subjectCode,
      type: slotData.type || 'Lecture',
      venue: slotData.venue || 'Hall 101',
      faculty: slotData.faculty || 'Unassigned',
    };

    setData((prev) => ({
      ...prev,
      schedule: [...prev.schedule, newSlot],
    }));

    if (isConfigured) {
      try {
        const res = await adminService.createScheduleSlot(newSlot);
        if (res?.data?.id) {
          setData((prev) => ({
            ...prev,
            schedule: prev.schedule.map((s) => (s.id === tempId ? { ...s, id: res.data.id } : s)),
          }));
        }
      } catch (err) {
        console.warn('Supabase schedule sync error, saved locally:', err);
      }
    }

    addToast('Class schedule slot added.');
    return newSlot;
  };

  const deleteScheduleSlot = async (id) => {
    setData((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((s) => s.id !== id),
    }));

    if (isConfigured) {
      await adminService.deleteScheduleSlot(id);
    }

    addToast('Schedule slot removed.');
  };

  // --- Notifications ---
  const markNotificationRead = (id) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    addToast('All notifications marked as read.', 'info');
  };

  // --- Reset Data ---
  const resetToDefaultData = () => {
    setData({
      students: initialStudents,
      subjects: initialSubjects,
      assignments: initialAssignments,
      exams: initialExams,
      schedule: initialSchedule,
      activityLogs: initialActivityLogs,
      notifications: initialNotifications,
    });
    addToast('Admin demo data reset to default.', 'info');
  };

  // --- CSV Export Helper ---
  const exportStudentsCSV = () => {
    const headers = [
      'Enrollment ID',
      'Name',
      'Email',
      'Department',
      'Semester',
      'Status',
      'Attendance Rate (%)',
      'CGPA',
      'Registration Date',
    ];

    const rows = data.students.map((s) => [
      s.enrollmentId,
      `"${s.name}"`,
      s.email,
      `"${s.department}"`,
      s.semester,
      s.status,
      s.attendanceRate,
      s.cgpa,
      s.registrationDate,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PrepWise_Students_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Students report exported as CSV.');
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminAuthenticated,
        adminUser,
        loading,
        login,
        logout,
        students: data.students,
        subjects: data.subjects,
        assignments: data.assignments,
        exams: data.exams,
        schedule: data.schedule,
        activityLogs: data.activityLogs,
        notifications: data.notifications,
        toasts,
        addToast,
        removeToast,
        addStudent,
        updateStudent,
        deleteStudent,
        addSubject,
        updateSubject,
        deleteSubject,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        addExam,
        updateExam,
        deleteExam,
        addScheduleSlot,
        deleteScheduleSlot,
        markNotificationRead,
        markAllNotificationsRead,
        resetToDefaultData,
        exportStudentsCSV,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
