import { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Download,
  X,
  Mail,
  Phone,
  Calendar,
  Award,
  GraduationCap,
  Clock,
  Filter,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import ConfirmModal from '../../components/admin/ConfirmModal';

const emptyStudentForm = {
  name: '',
  email: '',
  enrollmentId: '',
  department: 'Computer Science',
  semester: 'Semester 4',
  status: 'Active',
  attendanceRate: 90,
  cgpa: 3.5,
  phone: '',
  enrolledSubjects: ['CS301', 'CS302', 'CS303'],
};

export default function StudentManagement() {
  const {
    students,
    addStudent,
    updateStudent,
    deleteStudent,
    exportStudentsCSV,
  } = useAdmin();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  // Modal States
  const [selectedStudent, setSelectedStudent] = useState(null); // for View Details
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null); // null = Add, string = Edit
  const [formData, setFormData] = useState(emptyStudentForm);
  const [formErrors, setFormErrors] = useState({});

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        searchQuery === '' ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.enrollmentId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'All' || s.status.toLowerCase() === statusFilter.toLowerCase();

      const matchesDept =
        deptFilter === 'All' || s.department.toLowerCase() === deptFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [students, searchQuery, statusFilter, deptFilter]);

  // Open Add Student Modal
  const handleOpenAdd = () => {
    setEditingStudentId(null);
    setFormData(emptyStudentForm);
    setFormErrors({});
    setFormModalOpen(true);
  };

  // Open Edit Student Modal
  const handleOpenEdit = (student) => {
    setEditingStudentId(student.id);
    setFormData({
      name: student.name,
      email: student.email,
      enrollmentId: student.enrollmentId,
      department: student.department,
      semester: student.semester,
      status: student.status,
      attendanceRate: student.attendanceRate,
      cgpa: student.cgpa,
      phone: student.phone || '',
      enrolledSubjects: student.enrolledSubjects || ['CS301'],
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  // Validate and Submit Student Form
  const handleSubmitForm = (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (formData.attendanceRate < 0 || formData.attendanceRate > 100) {
      errors.attendanceRate = 'Attendance must be between 0 and 100%';
    }

    if (formData.cgpa < 0 || formData.cgpa > 4.0) {
      errors.cgpa = 'CGPA must be between 0.0 and 4.0';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (editingStudentId) {
      updateStudent(editingStudentId, formData);
    } else {
      addStudent(formData);
    }

    setFormModalOpen(false);
  };

  // Confirm and Execute Deletion
  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteStudent(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="admin-students-page animate-in">
      {/* Top Action & Summary Bar */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-filters">
          {/* Search Box */}
          <div style={{ position: 'relative' }}>
            <Search size={14} className="admin-search-icon" />
            <input
              type="text"
              className="admin-input-search"
              placeholder="Search by name, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <select
            className="admin-select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Probation">Academic Probation</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Department Filter */}
          <select
            className="admin-select-filter"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="All">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Data Science">Data Science</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Information Technology">Information Technology</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={exportStudentsCSV}
            title="Download CSV report"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenAdd}
          >
            <Plus size={16} />
            <span>Enroll Student</span>
          </button>
        </div>
      </div>

      {/* Student Records Table */}
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Enrollment ID</th>
              <th>Department / Sem</th>
              <th>Status</th>
              <th>Attendance</th>
              <th>CGPA</th>
              <th>Registered</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px 16px' }}>
                  <div className="empty-state-card" style={{ border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
                    <div className="empty-icon-box">
                      <Users size={22} />
                    </div>
                    <h3>No students match your search criteria</h3>
                    <p>Try clearing filters or search terms.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  {/* Name and Avatar */}
                  <td>
                    <div className="student-table-profile">
                      <div className="student-table-avatar">{student.avatar}</div>
                      <div>
                        <div className="student-name-bold">{student.name}</div>
                        <div className="student-id-sub">{student.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Enrollment ID */}
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: '600' }}>
                      {student.enrollmentId}
                    </span>
                  </td>

                  {/* Department & Semester */}
                  <td>
                    <div>
                      <div>{student.department}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        {student.semester}
                      </div>
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td>
                    <span
                      className={`admin-badge ${
                        student.status === 'Active'
                          ? 'badge-active'
                          : student.status === 'Probation'
                          ? 'badge-probation'
                          : 'badge-inactive'
                      }`}
                    >
                      {student.status}
                    </span>
                  </td>

                  {/* Attendance */}
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          fontWeight: '600',
                          color:
                            student.attendanceRate < 70
                              ? 'var(--color-coral)'
                              : student.attendanceRate < 85
                              ? 'var(--color-amber)'
                              : 'var(--color-emerald)',
                        }}
                      >
                        {student.attendanceRate}%
                      </span>
                    </div>
                  </td>

                  {/* CGPA */}
                  <td>
                    <span style={{ fontWeight: '600' }}>
                      {Number(student.cgpa).toFixed(2)}
                    </span>
                  </td>

                  {/* Registration Date */}
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {student.registrationDate}
                  </td>

                  {/* Actions */}
                  <td style={{ textAlign: 'right' }}>
                    <div className="admin-table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="admin-action-icon-btn"
                        onClick={() => setSelectedStudent(student)}
                        title="View Full Profile"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-action-icon-btn"
                        onClick={() => handleOpenEdit(student)}
                        title="Edit Student Record"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-action-icon-btn danger"
                        onClick={() => setDeleteTarget(student)}
                        title="Delete Student"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Footer info */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--border-color)',
            fontSize: '11px',
            color: 'var(--text-tertiary)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Showing {filteredStudents.length} of {students.length} students</span>
          <span>PrepWise Academic Database</span>
        </div>
      </div>

      {/* ========================================================
          View Student Details Modal
          ======================================================== */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="modal admin-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <GraduationCap size={20} />
              </div>
              <div>
                <h3 className="modal-title">{selectedStudent.name}</h3>
                <span className="modal-sub">
                  {selectedStudent.enrollmentId} · {selectedStudent.department}
                </span>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setSelectedStudent(null)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Metrics Bar */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                padding: '12px',
                background: 'var(--bg-hover)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '16px',
                textAlign: 'center',
              }}
            >
              <div>
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                  Status
                </span>
                <div style={{ fontWeight: '700', fontSize: '13px' }}>{selectedStudent.status}</div>
              </div>
              <div>
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                  CGPA
                </span>
                <div style={{ fontWeight: '700', fontSize: '13px', color: 'var(--color-primary)' }}>
                  {selectedStudent.cgpa}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                  Attendance
                </span>
                <div style={{ fontWeight: '700', fontSize: '13px' }}>
                  {selectedStudent.attendanceRate}%
                </div>
              </div>
              <div>
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                  Study Time
                </span>
                <div style={{ fontWeight: '700', fontSize: '13px' }}>
                  {selectedStudent.studyHoursThisMonth || 35} hrs
                </div>
              </div>
            </div>

            {/* Details List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--fs-xs)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={15} style={{ color: 'var(--text-tertiary)' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Email:</span>
                <strong>{selectedStudent.email}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={15} style={{ color: 'var(--text-tertiary)' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Contact Phone:</span>
                <strong>{selectedStudent.phone || 'Not recorded'}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={15} style={{ color: 'var(--text-tertiary)' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Registered Date:</span>
                <strong>{selectedStudent.registrationDate}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={15} style={{ color: 'var(--text-tertiary)' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Current Term:</span>
                <strong>{selectedStudent.semester}</strong>
              </div>
            </div>

            {/* Enrolled Courses */}
            <div style={{ marginTop: '16px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  color: 'var(--text-tertiary)',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Enrolled Academic Courses
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {selectedStudent.enrolledSubjects && selectedStudent.enrolledSubjects.length > 0 ? (
                  selectedStudent.enrolledSubjects.map((subCode) => (
                    <span
                      key={subCode}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--color-primary-light)',
                        color: 'var(--color-primary)',
                        fontSize: '11px',
                        fontWeight: '600',
                      }}
                    >
                      {subCode}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                    Standard semester curriculum assigned.
                  </span>
                )}
              </div>
            </div>

            <div className="modal-actions" style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedStudent(null)}
              >
                Close Profile
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const studentToEdit = selectedStudent;
                  setSelectedStudent(null);
                  handleOpenEdit(studentToEdit);
                }}
              >
                <Edit2 size={14} />
                <span>Edit Record</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          Add / Edit Student Modal Form
          ======================================================== */}
      {formModalOpen && (
        <div className="modal-overlay" onClick={() => setFormModalOpen(false)}>
          <div className="modal admin-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <Users size={20} />
              </div>
              <div>
                <h3 className="modal-title">
                  {editingStudentId ? 'Edit Student Record' : 'Enroll New Student'}
                </h3>
                <span className="modal-sub">
                  Academic record will be synced to local institutional database
                </span>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setFormModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="modal-form">
              <div className="admin-form-grid-2">
                {/* Full Name */}
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Liam O'Connor"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  {formErrors.name && (
                    <span style={{ fontSize: '11px', color: 'var(--color-coral)' }}>
                      {formErrors.name}
                    </span>
                  )}
                </div>

                {/* Email Address */}
                <div className="form-group">
                  <label className="form-label">Institutional Email *</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="student@prepwise.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  {formErrors.email && (
                    <span style={{ fontSize: '11px', color: 'var(--color-coral)' }}>
                      {formErrors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="admin-form-grid-2">
                {/* Enrollment ID */}
                <div className="form-group">
                  <label className="form-label">Enrollment ID</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Leave empty for auto-generation (PW-2024-xxx)"
                    value={formData.enrollmentId}
                    onChange={(e) => setFormData({ ...formData, enrollmentId: e.target.value })}
                  />
                </div>

                {/* Contact Phone */}
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-grid-2">
                {/* Department */}
                <div className="form-group">
                  <label className="form-label">Academic Department</label>
                  <select
                    className="form-select"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                  </select>
                </div>

                {/* Semester */}
                <div className="form-group">
                  <label className="form-label">Current Semester</label>
                  <select
                    className="form-select"
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  >
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                    <option value="Semester 3">Semester 3</option>
                    <option value="Semester 4">Semester 4</option>
                    <option value="Semester 5">Semester 5</option>
                    <option value="Semester 6">Semester 6</option>
                    <option value="Semester 7">Semester 7</option>
                    <option value="Semester 8">Semester 8</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-grid-2">
                {/* Academic Status */}
                <div className="form-group">
                  <label className="form-label">Academic Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Active">Active</option>
                    <option value="Probation">Academic Probation</option>
                    <option value="Inactive">Inactive / Suspended</option>
                  </select>
                </div>

                {/* Attendance Rate */}
                <div className="form-group">
                  <label className="form-label">Attendance Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="form-input"
                    value={formData.attendanceRate}
                    onChange={(e) =>
                      setFormData({ ...formData, attendanceRate: Number(e.target.value) })
                    }
                  />
                  {formErrors.attendanceRate && (
                    <span style={{ fontSize: '11px', color: 'var(--color-coral)' }}>
                      {formErrors.attendanceRate}
                    </span>
                  )}
                </div>
              </div>

              {/* CGPA */}
              <div className="form-group">
                <label className="form-label">Current CGPA (0.00 - 4.00)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  className="form-input"
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                />
                {formErrors.cgpa && (
                  <span style={{ fontSize: '11px', color: 'var(--color-coral)' }}>
                    {formErrors.cgpa}
                  </span>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setFormModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStudentId ? 'Save Changes' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          Delete Confirmation Modal
          ======================================================== */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete student "${deleteTarget?.name}" (${deleteTarget?.enrollmentId})? This will remove all associated grades and attendance records.`}
        confirmLabel="Delete Student"
        isDanger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
