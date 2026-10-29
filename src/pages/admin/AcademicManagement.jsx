import { useState } from 'react';
import {
  BookOpen,
  FileText,
  Calendar,
  Clock,
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  MapPin,
  User,
  GraduationCap,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import ConfirmModal from '../../components/admin/ConfirmModal';

export default function AcademicManagement() {
  const {
    subjects,
    assignments,
    exams,
    schedule,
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
  } = useAdmin();

  const [activeTab, setActiveTab] = useState('subjects'); // subjects, assignments, exams, schedule
  const [searchQuery, setSearchQuery] = useState('');

  // Delete Confirm Modal State
  const [deleteDialog, setDeleteDialog] = useState(null); // { type, item }

  // -------------------------------------------------------------
  // Subject Modal State & Handlers
  // -------------------------------------------------------------
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState(null);
  const [subjectForm, setSubjectForm] = useState({
    code: '',
    name: '',
    shortName: '',
    department: 'Computer Science',
    credits: 4,
    faculty: '',
    difficulty: 'Medium',
    enrolledStudents: 120,
    syllabusProgress: 50,
  });

  const handleOpenAddSubject = () => {
    setEditingSubjectId(null);
    setSubjectForm({
      code: '',
      name: '',
      shortName: '',
      department: 'Computer Science',
      credits: 4,
      faculty: '',
      difficulty: 'Medium',
      enrolledStudents: 120,
      syllabusProgress: 50,
    });
    setSubjectModalOpen(true);
  };

  const handleOpenEditSubject = (sub) => {
    setEditingSubjectId(sub.id);
    setSubjectForm({
      code: sub.code,
      name: sub.name,
      shortName: sub.shortName || '',
      department: sub.department || 'Computer Science',
      credits: sub.credits || 4,
      faculty: sub.faculty || '',
      difficulty: sub.difficulty || 'Medium',
      enrolledStudents: sub.enrolledStudents || 120,
      syllabusProgress: sub.syllabusProgress || 50,
    });
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (e) => {
    e.preventDefault();
    if (!subjectForm.code || !subjectForm.name) return;
    if (editingSubjectId) {
      updateSubject(editingSubjectId, subjectForm);
    } else {
      addSubject(subjectForm);
    }
    setSubjectModalOpen(false);
  };

  // -------------------------------------------------------------
  // Assignment Modal State & Handlers
  // -------------------------------------------------------------
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [editingAssignmentId, setEditingAssignmentId] = useState(null);
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    subjectCode: subjects[0]?.code || 'CS301',
    dueDate: '',
    maxMarks: 100,
    status: 'Published',
  });

  const handleOpenAddAssignment = () => {
    setEditingAssignmentId(null);
    setAssignmentForm({
      title: '',
      subjectCode: subjects[0]?.code || 'CS301',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      maxMarks: 100,
      status: 'Published',
    });
    setAssignmentModalOpen(true);
  };

  const handleOpenEditAssignment = (asg) => {
    setEditingAssignmentId(asg.id);
    setAssignmentForm({
      title: asg.title,
      subjectCode: asg.subjectCode,
      dueDate: asg.dueDate,
      maxMarks: asg.maxMarks,
      status: asg.status,
    });
    setAssignmentModalOpen(true);
  };

  const handleSaveAssignment = (e) => {
    e.preventDefault();
    if (!assignmentForm.title || !assignmentForm.dueDate) return;
    if (editingAssignmentId) {
      updateAssignment(editingAssignmentId, assignmentForm);
    } else {
      addAssignment(assignmentForm);
    }
    setAssignmentModalOpen(false);
  };

  // -------------------------------------------------------------
  // Exam Modal State & Handlers
  // -------------------------------------------------------------
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [examForm, setExamForm] = useState({
    subjectCode: subjects[0]?.code || 'CS301',
    type: 'Final Theory Exam',
    date: '',
    time: '10:00 AM - 01:00 PM',
    venue: 'Main Auditorium',
    durationMinutes: 180,
    registeredStudents: 120,
  });

  const handleOpenAddExam = () => {
    setEditingExamId(null);
    setExamForm({
      subjectCode: subjects[0]?.code || 'CS301',
      type: 'Final Theory Exam',
      date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      time: '10:00 AM - 01:00 PM',
      venue: 'Main Auditorium Hall 3',
      durationMinutes: 180,
      registeredStudents: 124,
    });
    setExamModalOpen(true);
  };

  const handleOpenEditExam = (ex) => {
    setEditingExamId(ex.id);
    setExamForm({
      subjectCode: ex.subjectCode,
      type: ex.type,
      date: ex.date,
      time: ex.time,
      venue: ex.venue,
      durationMinutes: ex.durationMinutes,
      registeredStudents: ex.registeredStudents,
    });
    setExamModalOpen(true);
  };

  const handleSaveExam = (e) => {
    e.preventDefault();
    if (!examForm.subjectCode || !examForm.date) return;
    if (editingExamId) {
      updateExam(editingExamId, examForm);
    } else {
      addExam(examForm);
    }
    setExamModalOpen(false);
  };

  // -------------------------------------------------------------
  // Schedule Slot Modal State & Handlers
  // -------------------------------------------------------------
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [slotForm, setSlotForm] = useState({
    day: 'Monday',
    time: '09:00 - 10:30',
    subjectCode: subjects[0]?.code || 'CS301',
    subjectName: subjects[0]?.name || 'Database Management Systems',
    type: 'Lecture',
    venue: 'Hall 301',
    faculty: subjects[0]?.faculty || 'Dr. Raymond Holt',
  });

  const handleOpenAddSlot = () => {
    const firstSub = subjects[0];
    setSlotForm({
      day: 'Monday',
      time: '09:00 - 10:30',
      subjectCode: firstSub?.code || 'CS301',
      subjectName: firstSub?.name || 'Database Management Systems',
      type: 'Lecture',
      venue: 'Hall 301',
      faculty: firstSub?.faculty || 'Dr. Raymond Holt',
    });
    setSlotModalOpen(true);
  };

  const handleSaveSlot = (e) => {
    e.preventDefault();
    if (!slotForm.time.trim() || !slotForm.venue.trim()) return;
    const subObj = subjects.find((s) => s.code === slotForm.subjectCode);
    const enrichedSlot = {
      ...slotForm,
      subjectName: subObj?.name || slotForm.subjectName || slotForm.subjectCode,
      faculty: slotForm.faculty || subObj?.faculty || 'Unassigned',
    };
    addScheduleSlot(enrichedSlot);
    setSlotModalOpen(false);
  };

  // -------------------------------------------------------------
  // Confirmation Delete Execution
  // -------------------------------------------------------------
  const executeDelete = () => {
    if (!deleteDialog) return;
    const { type, item } = deleteDialog;
    if (type === 'subject') deleteSubject(item.id);
    if (type === 'assignment') deleteAssignment(item.id);
    if (type === 'exam') deleteExam(item.id);
    if (type === 'schedule') deleteScheduleSlot(item.id);
    setDeleteDialog(null);
  };

  // Filtered lists based on searchQuery
  const filteredSubjects = subjects.filter(
    (s) =>
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.faculty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAssignments = assignments.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.subjectCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredExams = exams.filter(
    (e) =>
      e.subjectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="admin-academic-page animate-in">
      {/* Tab Navigation */}
      <div className="admin-tabs-nav">
        <button
          className={`admin-tab-btn ${activeTab === 'subjects' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('subjects');
            setSearchQuery('');
          }}
        >
          <BookOpen size={16} />
          <span>Subjects & Courses</span>
          <span className="admin-tab-count">{subjects.length}</span>
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('assignments');
            setSearchQuery('');
          }}
        >
          <FileText size={16} />
          <span>Assignments</span>
          <span className="admin-tab-count">{assignments.length}</span>
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'exams' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('exams');
            setSearchQuery('');
          }}
        >
          <Calendar size={16} />
          <span>Exams Roster</span>
          <span className="admin-tab-count">{exams.length}</span>
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('schedule');
            setSearchQuery('');
          }}
        >
          <Clock size={16} />
          <span>Class Timetable</span>
          <span className="admin-tab-count">{schedule.length}</span>
        </button>
      </div>

      {/* -----------------------------------------------------------
          TAB 1: SUBJECTS & COURSES
          ----------------------------------------------------------- */}
      {activeTab === 'subjects' && (
        <div>
          <div className="admin-toolbar">
            <div className="admin-toolbar-filters">
              <div style={{ position: 'relative' }}>
                <Search size={14} className="admin-search-icon" />
                <input
                  type="text"
                  className="admin-input-search"
                  placeholder="Search subject code, title, faculty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleOpenAddSubject}>
              <Plus size={16} />
              <span>Add Subject</span>
            </button>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Subject Name</th>
                  <th>Department</th>
                  <th>Faculty</th>
                  <th>Credits</th>
                  <th>Enrolled</th>
                  <th>Syllabus Progress</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubjects.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <span style={{ fontWeight: '700', fontFamily: 'monospace' }}>
                        {sub.code}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600' }}>{sub.name}</div>
                      <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        Difficulty: {sub.difficulty}
                      </span>
                    </td>
                    <td>{sub.department}</td>
                    <td>{sub.faculty}</td>
                    <td>{sub.credits} Credits</td>
                    <td>{sub.enrolledStudents} Students</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '80px',
                            height: '6px',
                            background: 'var(--bg-hover)',
                            borderRadius: '3px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${sub.syllabusProgress}%`,
                              height: '100%',
                              background: 'var(--color-primary)',
                            }}
                          />
                        </div>
                        <span style={{ fontWeight: '600', fontSize: '11px' }}>
                          {sub.syllabusProgress}%
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="admin-table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-action-icon-btn"
                          onClick={() => handleOpenEditSubject(sub)}
                          title="Edit Course"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="admin-action-icon-btn danger"
                          onClick={() =>
                            setDeleteDialog({
                              type: 'subject',
                              item: sub,
                              message: `Delete course "${sub.code} - ${sub.name}"? This removes topics and sessions.`,
                            })
                          }
                          title="Delete Course"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------
          TAB 2: ASSIGNMENTS
          ----------------------------------------------------------- */}
      {activeTab === 'assignments' && (
        <div>
          <div className="admin-toolbar">
            <div className="admin-toolbar-filters">
              <div style={{ position: 'relative' }}>
                <Search size={14} className="admin-search-icon" />
                <input
                  type="text"
                  className="admin-input-search"
                  placeholder="Search assignment title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleOpenAddAssignment}>
              <Plus size={16} />
              <span>Create Assignment</span>
            </button>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Assignment Title</th>
                  <th>Course</th>
                  <th>Due Date</th>
                  <th>Max Marks</th>
                  <th>Submissions</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssignments.map((asg) => {
                  const pct = Math.round((asg.submissionsCount / (asg.totalStudents || 1)) * 100);
                  return (
                    <tr key={asg.id}>
                      <td>
                        <span style={{ fontWeight: '600' }}>{asg.title}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: '700', fontFamily: 'monospace' }}>
                          {asg.subjectCode}
                        </span>
                      </td>
                      <td>{asg.dueDate}</td>
                      <td>{asg.maxMarks} pts</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '600' }}>
                            {asg.submissionsCount} / {asg.totalStudents}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                            ({pct}%)
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`admin-badge ${
                            asg.status === 'Published'
                              ? 'badge-active'
                              : asg.status === 'Graded'
                              ? 'badge-primary'
                              : 'badge-inactive'
                          }`}
                        >
                          {asg.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="admin-table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-action-icon-btn"
                            onClick={() => handleOpenEditAssignment(asg)}
                            title="Edit Assignment"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="admin-action-icon-btn danger"
                            onClick={() =>
                              setDeleteDialog({
                                type: 'assignment',
                                item: asg,
                                message: `Permanently delete assignment "${asg.title}"?`,
                              })
                            }
                            title="Delete Assignment"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------
          TAB 3: EXAMS ROSTER
          ----------------------------------------------------------- */}
      {activeTab === 'exams' && (
        <div>
          <div className="admin-toolbar">
            <div className="admin-toolbar-filters">
              <div style={{ position: 'relative' }}>
                <Search size={14} className="admin-search-icon" />
                <input
                  type="text"
                  className="admin-input-search"
                  placeholder="Search exam venue, code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleOpenAddExam}>
              <Plus size={16} />
              <span>Schedule Exam</span>
            </button>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Exam Type</th>
                  <th>Date & Time</th>
                  <th>Hall / Venue</th>
                  <th>Duration</th>
                  <th>Registered</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((ex) => (
                  <tr key={ex.id}>
                    <td>
                      <span style={{ fontWeight: '700', fontFamily: 'monospace' }}>
                        {ex.subjectCode}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600' }}>{ex.type}</div>
                    </td>
                    <td>
                      <div>{ex.date}</div>
                      <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        {ex.time}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={13} style={{ color: 'var(--text-tertiary)' }} />
                        <span>{ex.venue}</span>
                      </div>
                    </td>
                    <td>{ex.durationMinutes} mins</td>
                    <td>{ex.registeredStudents} candidates</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="admin-table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-action-icon-btn"
                          onClick={() => handleOpenEditExam(ex)}
                          title="Edit Exam Schedule"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="admin-action-icon-btn danger"
                          onClick={() =>
                            setDeleteDialog({
                              type: 'exam',
                              item: ex,
                              message: `Cancel exam for ${ex.subjectCode} on ${ex.date}?`,
                            })
                          }
                          title="Cancel Exam"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------
          TAB 4: CLASS TIMETABLE / SCHEDULE
          ----------------------------------------------------------- */}
      {activeTab === 'schedule' && (
        <div>
          <div className="admin-toolbar">
            <div className="admin-toolbar-filters">
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                Weekly Lecture & Laboratory Allocations
              </span>
            </div>
            <button className="btn btn-primary" onClick={handleOpenAddSlot}>
              <Plus size={16} />
              <span>Add Schedule Slot</span>
            </button>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Time Slot</th>
                  <th>Course</th>
                  <th>Session Type</th>
                  <th>Hall / Lab Venue</th>
                  <th>Assigned Faculty</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span
                        className="admin-badge badge-primary"
                        style={{ fontWeight: '700' }}
                      >
                        {item.day}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace' }}>{item.time}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700' }}>{item.subjectCode}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        {item.subjectName}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.type === 'Lecture' ? 'badge-active' : 'badge-probation'
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td>{item.venue}</td>
                    <td>{item.faculty}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="admin-action-icon-btn danger"
                        style={{ marginLeft: 'auto' }}
                        onClick={() =>
                          setDeleteDialog({
                            type: 'schedule',
                            item,
                            message: `Remove timetable slot for ${item.subjectCode} on ${item.day}?`,
                          })
                        }
                        title="Delete Slot"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================
          SUBJECT MODAL (ADD / EDIT)
          ========================================================= */}
      {subjectModalOpen && (
        <div className="modal-overlay" onClick={() => setSubjectModalOpen(false)}>
          <div className="modal admin-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <BookOpen size={20} />
              </div>
              <div>
                <h3 className="modal-title">
                  {editingSubjectId ? 'Edit Subject / Course' : 'Add Academic Subject'}
                </h3>
                <span className="modal-sub">Define course curriculum attributes</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setSubjectModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="modal-form">
              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Course Code *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. CS301"
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Course Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Database Management Systems"
                    value={subjectForm.name}
                    onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Computer Science"
                    value={subjectForm.department}
                    onChange={(e) =>
                      setSubjectForm({ ...subjectForm, department: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Lead Faculty</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Dr. Raymond Holt"
                    value={subjectForm.faculty}
                    onChange={(e) => setSubjectForm({ ...subjectForm, faculty: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Credit Hours</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    className="form-input"
                    value={subjectForm.credits}
                    onChange={(e) =>
                      setSubjectForm({ ...subjectForm, credits: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Difficulty Rating</label>
                  <select
                    className="form-select"
                    value={subjectForm.difficulty}
                    onChange={(e) =>
                      setSubjectForm({ ...subjectForm, difficulty: e.target.value })
                    }
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Current Syllabus Coverage (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="form-input"
                  value={subjectForm.syllabusProgress}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, syllabusProgress: Number(e.target.value) })
                  }
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSubjectModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingSubjectId ? 'Save Subject' : 'Create Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          ASSIGNMENT MODAL (ADD / EDIT)
          ========================================================= */}
      {assignmentModalOpen && (
        <div className="modal-overlay" onClick={() => setAssignmentModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <FileText size={20} />
              </div>
              <div>
                <h3 className="modal-title">
                  {editingAssignmentId ? 'Edit Assignment' : 'Create Assignment'}
                </h3>
                <span className="modal-sub">Set deadlines and submission expectations</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setAssignmentModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAssignment} className="modal-form">
              <div className="form-group">
                <label className="form-label">Assignment Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Normalization Problem Set"
                  value={assignmentForm.title}
                  onChange={(e) =>
                    setAssignmentForm({ ...assignmentForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Target Course *</label>
                <select
                  className="form-select"
                  value={assignmentForm.subjectCode}
                  onChange={(e) =>
                    setAssignmentForm({ ...assignmentForm, subjectCode: e.target.value })
                  }
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Submission Due Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={assignmentForm.dueDate}
                    onChange={(e) =>
                      setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Maximum Points</label>
                  <input
                    type="number"
                    min="10"
                    max="200"
                    className="form-input"
                    value={assignmentForm.maxMarks}
                    onChange={(e) =>
                      setAssignmentForm({ ...assignmentForm, maxMarks: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={assignmentForm.status}
                  onChange={(e) =>
                    setAssignmentForm({ ...assignmentForm, status: e.target.value })
                  }
                >
                  <option value="Published">Published (Active for Students)</option>
                  <option value="Draft">Draft (Hidden)</option>
                  <option value="Graded">Graded (Locked)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setAssignmentModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingAssignmentId ? 'Save Assignment' : 'Publish Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          EXAM MODAL (ADD / EDIT)
          ========================================================= */}
      {examModalOpen && (
        <div className="modal-overlay" onClick={() => setExamModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <Calendar size={20} />
              </div>
              <div>
                <h3 className="modal-title">
                  {editingExamId ? 'Edit Exam' : 'Schedule Examination'}
                </h3>
                <span className="modal-sub">Allocate examination slots and campus venue</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setExamModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveExam} className="modal-form">
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <select
                  className="form-select"
                  value={examForm.subjectCode}
                  onChange={(e) => setExamForm({ ...examForm, subjectCode: e.target.value })}
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Exam Classification</label>
                <select
                  className="form-select"
                  value={examForm.type}
                  onChange={(e) => setExamForm({ ...examForm, type: e.target.value })}
                >
                  <option value="Final Theory Exam">Final Theory Exam</option>
                  <option value="Mid-Term Theory Exam">Mid-Term Theory Exam</option>
                  <option value="Lab Practical Assessment">Lab Practical Assessment</option>
                  <option value="Quiz Assessment">Quiz Assessment</option>
                </select>
              </div>

              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={examForm.date}
                    onChange={(e) => setExamForm({ ...examForm, date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Timing</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="10:00 AM - 01:00 PM"
                    value={examForm.time}
                    onChange={(e) => setExamForm({ ...examForm, time: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Venue / Room</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Hall 301, Block A"
                    value={examForm.venue}
                    onChange={(e) => setExamForm({ ...examForm, venue: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (Minutes)</label>
                  <input
                    type="number"
                    min="30"
                    max="240"
                    className="form-input"
                    value={examForm.durationMinutes}
                    onChange={(e) =>
                      setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setExamModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingExamId ? 'Save Schedule' : 'Confirm Exam Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          SCHEDULE SLOT MODAL (ADD)
          ========================================================= */}
      {slotModalOpen && (
        <div className="modal-overlay" onClick={() => setSlotModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <Clock size={20} />
              </div>
              <div>
                <h3 className="modal-title">Add Timetable Slot</h3>
                <span className="modal-sub">Allocate recurring weekly classroom schedule</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setSlotModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSlot} className="modal-form">
              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Day of Week</label>
                  <select
                    className="form-select"
                    value={slotForm.day}
                    onChange={(e) => setSlotForm({ ...slotForm, day: e.target.value })}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Time Span</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="09:00 - 10:30"
                    value={slotForm.time}
                    onChange={(e) => setSlotForm({ ...slotForm, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Course</label>
                <select
                  className="form-select"
                  value={slotForm.subjectCode}
                  onChange={(e) => {
                    const selCode = e.target.value;
                    const matchedSub = subjects.find((s) => s.code === selCode);
                    setSlotForm({
                      ...slotForm,
                      subjectCode: selCode,
                      subjectName: matchedSub?.name || selCode,
                      faculty: matchedSub?.faculty || slotForm.faculty,
                    });
                  }}
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-grid-2">
                <div className="form-group">
                  <label className="form-label">Session Type</label>
                  <select
                    className="form-select"
                    value={slotForm.type}
                    onChange={(e) => setSlotForm({ ...slotForm, type: e.target.value })}
                  >
                    <option value="Lecture">Lecture</option>
                    <option value="Practical Lab">Practical Lab</option>
                    <option value="Tutorial">Tutorial</option>
                    <option value="Seminar">Seminar</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Venue / Hall</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Hall 301"
                    value={slotForm.venue}
                    onChange={(e) => setSlotForm({ ...slotForm, venue: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSlotModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteDialog)}
        title="Confirm Deletion"
        message={deleteDialog?.message}
        confirmLabel="Confirm Delete"
        isDanger={true}
        onConfirm={executeDelete}
        onCancel={() => setDeleteDialog(null)}
      />
    </div>
  );
}
