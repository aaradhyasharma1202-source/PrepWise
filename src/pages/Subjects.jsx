import { useState, useEffect } from 'react';
import { Plus, Search, Filter, BookOpen, Layers, CheckCircle2, ArrowUpDown } from 'lucide-react';
import SubjectCard from '../components/SubjectCard';
import { getSubjectProgress } from '../data/data';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { fireCelebration } from '../utils/confetti';

export default function Subjects() {
  const { user: authUser } = useAuth();
  const [subjectsList, setSubjectsList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [sortBy, setSortBy] = useState('examDate');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [form, setForm] = useState({
    name: '',
    fullName: '',
    code: '',
    difficulty: 'Medium',
    examDays: '21',
  });

  useEffect(() => {
    let mounted = true;
    async function loadSubjects() {
      if (!authUser?.id) return;
      setLoading(true);
      try {
        const res = await studentService.getSubjects(authUser.id);
        if (mounted && res.data) {
          setSubjectsList(res.data);
        }
      } catch (err) {
        console.error('Could not load subjects from the Java backend:', err);
        if (mounted) setErrorMessage(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadSubjects();
    return () => {
      mounted = false;
    };
  }, [authUser?.id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleAddSubject(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    setErrorMessage('');

    const daysOffset = parseInt(form.examDays, 10) || 20;
    const examDate = new Date();
    examDate.setDate(examDate.getDate() + daysOffset);

    const newSubject = {
      id: form.name.toLowerCase().replace(/\s+/g, '-'),
      name: form.name,
      fullName: form.fullName || form.name,
      code: form.code,
      examDate: examDate,
      difficulty: form.difficulty,
      topics: [
        { id: `t-${Date.now()}-1`, name: 'Introduction & Core Concepts', status: 'not-started' },
        { id: `t-${Date.now()}-2`, name: 'Key Principles & Models', status: 'not-started' },
        { id: `t-${Date.now()}-3`, name: 'Advanced Topics & Practice', status: 'not-started' },
      ],
    };

    setLoading(true);
    try {
      const result = await studentService.createSubject(newSubject);
      setSubjectsList((prev) => [...prev, result.data]);
      setForm({ name: '', fullName: '', code: '', difficulty: 'Medium', examDays: '21' });
      setShowModal(false);
      fireCelebration();
    } catch (err) {
      console.error('Could not create subject in the Java backend:', err);
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Filter & Search
  const filteredSubjects = subjectsList.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDiff =
      selectedDifficulty === 'All' || s.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
    return matchesSearch && matchesDiff;
  });

  // Sorting
  const sortedSubjects = [...filteredSubjects].sort((a, b) => {
    if (sortBy === 'examDate') {
      return new Date(a.examDate) - new Date(b.examDate);
    }
    if (sortBy === 'progressAsc') {
      return getSubjectProgress(a) - getSubjectProgress(b);
    }
    if (sortBy === 'progressDesc') {
      return getSubjectProgress(b) - getSubjectProgress(a);
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  return (
    <div className="subjects-page animate-in">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="section-badge">
            <BookOpen size={13} /> Curriculum Overview
          </div>
          <h1 className="page-title">Subjects & Courses</h1>
          <p className="page-subtitle">
            Manage your courses, break down topics, and track exam readiness.
          </p>
        </div>

        <button className="btn btn-primary btn-glow" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          <span>Add New Subject</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-search-bar">
        {/* Search input */}
        <div className="search-input-wrap">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search subjects by name or code (e.g. CS301, OS)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="search-clear-btn" onClick={() => setSearchTerm('')}>
              ×
            </button>
          )}
        </div>

        {/* Difficulty Filter Chips */}
        <div className="difficulty-filter-group">
          {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
            <button
              key={diff}
              className={`filter-chip ${selectedDifficulty === diff ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty(diff)}
            >
              {diff}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="sort-select-wrap">
          <ArrowUpDown size={15} className="sort-icon" />
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="examDate">Sort: Soonest Exam</option>
            <option value="progressDesc">Sort: Highest Progress</option>
            <option value="progressAsc">Sort: Needs Most Work</option>
            <option value="name">Sort: Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Subject Grid */}
      {errorMessage && (
        <div role="alert" style={{ color: 'var(--color-coral)', marginBottom: '12px' }}>
          {errorMessage}
        </div>
      )}
      {sortedSubjects.length > 0 ? (
        <div className="subject-grid">
          {sortedSubjects.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      ) : (
        <div className="empty-state-card">
          <div className="empty-icon-box">
            <Search size={32} />
          </div>
          <h3>No subjects found</h3>
          <p>Try adjusting your search query or difficulty filter.</p>
          <button
            className="btn btn-secondary"
            style={{ marginTop: '12px' }}
            onClick={() => {
              setSearchTerm('');
              setSelectedDifficulty('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Add Subject Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon-badge">
                <BookOpen size={20} />
              </div>
              <div>
                <h2 className="modal-title">Add New Subject</h2>
                <p className="modal-sub">Create a new course and organize topics for study.</p>
              </div>
            </div>

            <form className="modal-form" onSubmit={handleAddSubject}>
              {errorMessage && (
                <div role="alert" style={{ color: 'var(--color-coral)' }}>
                  {errorMessage}
                </div>
              )}
              <div className="form-group">
                <label className="form-label" htmlFor="subject-name">
                  Short Name / Abbreviation
                </label>
                <input
                  id="subject-name"
                  className="form-input"
                  type="text"
                  name="name"
                  placeholder="e.g. AI / DBMS / Web Dev"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="subject-fullname">
                  Full Course Title
                </label>
                <input
                  id="subject-fullname"
                  className="form-input"
                  type="text"
                  name="fullName"
                  placeholder="e.g. Artificial Intelligence & Expert Systems"
                  value={form.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="subject-code">
                    Course Code
                  </label>
                  <input
                    id="subject-code"
                    className="form-input"
                    type="text"
                    name="code"
                    placeholder="e.g. CS401"
                    value={form.code}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="subject-difficulty">
                    Difficulty Level
                  </label>
                  <select
                    id="subject-difficulty"
                    className="form-select"
                    name="difficulty"
                    value={form.difficulty}
                    onChange={handleChange}
                  >
                    <option value="Easy">Easy (Light revision)</option>
                    <option value="Medium">Medium (Moderate practice)</option>
                    <option value="Hard">Hard (High focus needed)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="exam-days">
                  Days Until Exam
                </label>
                <input
                  id="exam-days"
                  className="form-input"
                  type="number"
                  name="examDays"
                  min="1"
                  max="180"
                  value={form.examDays}
                  onChange={handleChange}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-glow"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Create Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
