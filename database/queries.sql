-- PrepWise Common Queries

-- =========================================
-- Dashboard
-- =========================================

-- Get today's study sessions for a user
SELECT ss.session_id, ss.session_date, ss.duration, ss.priority,
       ss.notes, ss.completed, ss.topic_name,
       s.name AS subject_name, s.code AS subject_code
FROM study_sessions ss
JOIN subjects s ON ss.subject_id = s.subject_id
WHERE ss.user_id = ?
  AND DATE(ss.session_date) = CURDATE()
ORDER BY ss.session_date ASC;

-- Get upcoming exams (next 30 days)
SELECT subject_id, name, full_name, code, exam_date,
       DATEDIFF(exam_date, CURDATE()) AS days_left
FROM subjects
WHERE user_id = ?
  AND exam_date >= CURDATE()
ORDER BY exam_date ASC;

-- Get total hours studied this week
SELECT SUM(duration) / 60.0 AS hours_studied
FROM study_sessions
WHERE user_id = ?
  AND completed = TRUE
  AND YEARWEEK(session_date, 1) = YEARWEEK(CURDATE(), 1);

-- Get sessions completed this week
SELECT COUNT(*) AS sessions_completed
FROM study_sessions
WHERE user_id = ?
  AND completed = TRUE
  AND YEARWEEK(session_date, 1) = YEARWEEK(CURDATE(), 1);


-- =========================================
-- Subjects
-- =========================================

-- Get all subjects for a user with topic counts
SELECT s.subject_id, s.name, s.full_name, s.code, s.exam_date, s.difficulty,
       COUNT(t.topic_id) AS total_topics,
       SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completed_topics
FROM subjects s
LEFT JOIN topics t ON s.subject_id = t.subject_id
WHERE s.user_id = ?
GROUP BY s.subject_id
ORDER BY s.exam_date ASC;

-- Get topics for a subject
SELECT topic_id, name, status
FROM topics
WHERE subject_id = ?
ORDER BY topic_id ASC;

-- Update topic status
UPDATE topics
SET status = ?
WHERE topic_id = ?;

-- Add a new subject
INSERT INTO subjects (user_id, name, full_name, code, exam_date, difficulty)
VALUES (?, ?, ?, ?, ?, ?);

-- Add a topic to a subject
INSERT INTO topics (subject_id, name, status)
VALUES (?, ?, 'not-started');


-- =========================================
-- Study Planner
-- =========================================

-- Get sessions for a specific date
SELECT ss.session_id, ss.session_date, ss.duration, ss.priority,
       ss.notes, ss.completed, ss.topic_name,
       s.name AS subject_name
FROM study_sessions ss
JOIN subjects s ON ss.subject_id = s.subject_id
WHERE ss.user_id = ?
  AND DATE(ss.session_date) = ?
ORDER BY ss.session_date ASC;

-- Add a new study session
INSERT INTO study_sessions (user_id, subject_id, topic_name, session_date, duration, priority, notes)
VALUES (?, ?, ?, ?, ?, ?, ?);

-- Toggle session completion
UPDATE study_sessions
SET completed = NOT completed
WHERE session_id = ?;


-- =========================================
-- Progress
-- =========================================

-- Overall progress across all subjects
SELECT
  COUNT(*) AS total_topics,
  SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completed,
  SUM(CASE WHEN t.status = 'in-progress' THEN 1 ELSE 0 END) AS in_progress
FROM topics t
JOIN subjects s ON t.subject_id = s.subject_id
WHERE s.user_id = ?;

-- Hours studied per day this week
SELECT DATE(session_date) AS study_date,
       SUM(duration) / 60.0 AS hours
FROM study_sessions
WHERE user_id = ?
  AND completed = TRUE
  AND YEARWEEK(session_date, 1) = YEARWEEK(CURDATE(), 1)
GROUP BY DATE(session_date)
ORDER BY study_date ASC;
