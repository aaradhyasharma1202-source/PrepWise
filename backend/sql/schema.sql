CREATE DATABASE IF NOT EXISTS prepwise;
USE prepwise;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(254) NULL,
    full_name VARCHAR(120) NOT NULL DEFAULT '',
    role ENUM('student', 'teacher', 'admin') NOT NULL DEFAULT 'student',
    student_grade VARCHAR(80) NULL,
    password_hash CHAR(64) NOT NULL,
    password_salt VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_email (email)
);

CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    code VARCHAR(20) NOT NULL,
    name VARCHAR(120) NOT NULL,
    exam_date DATE NOT NULL,
    difficulty ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL,
    UNIQUE KEY unique_subject_code_per_user (user_id, code),
    UNIQUE KEY unique_subject_id_owner (id, user_id),
    CONSTRAINT fk_subjects_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS topics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    subject_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    status ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')
        NOT NULL DEFAULT 'NOT_STARTED',
    UNIQUE KEY unique_topic_id_owner (id, user_id),
    CONSTRAINT fk_topics_subject_owner
        FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects(id, user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS study_sessions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    subject_id BIGINT NOT NULL,
    topic_name VARCHAR(120) NOT NULL,
    start_at DATETIME NOT NULL,
    duration_minutes INT NOT NULL,
    priority ENUM('LOW', 'NORMAL', 'HIGH') NOT NULL DEFAULT 'NORMAL',
    notes VARCHAR(500) NOT NULL DEFAULT '',
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_session_duration CHECK (duration_minutes > 0),
    CONSTRAINT fk_sessions_subject_owner
        FOREIGN KEY (subject_id, user_id)
        REFERENCES subjects(id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_topics_subject_owner ON topics(subject_id, user_id);
CREATE INDEX idx_sessions_owner_start ON study_sessions(user_id, start_at);

CREATE TABLE IF NOT EXISTS teacher_classes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    join_code CHAR(8) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_class_id_teacher (id, teacher_id),
    CONSTRAINT fk_teacher_classes_teacher
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS class_enrollments (
    class_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (class_id, student_id),
    KEY idx_class_enrollments_student (student_id),
    CONSTRAINT fk_class_enrollments_class
        FOREIGN KEY (class_id) REFERENCES teacher_classes(id) ON DELETE CASCADE,
    CONSTRAINT fk_class_enrollments_student
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    class_id BIGINT NOT NULL,
    teacher_id BIGINT NOT NULL,
    title VARCHAR(160) NOT NULL,
    description VARCHAR(2000) NOT NULL DEFAULT '',
    due_date DATE NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_assignment_id_class (id, class_id),
    KEY idx_assignments_teacher_class (teacher_id, class_id),
    CONSTRAINT fk_assignments_class_teacher
        FOREIGN KEY (class_id, teacher_id)
        REFERENCES teacher_classes(id, teacher_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignment_completions (
    assignment_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (assignment_id, student_id),
    CONSTRAINT fk_assignment_completions_assignment
        FOREIGN KEY (assignment_id, class_id)
        REFERENCES assignments(id, class_id) ON DELETE CASCADE,
    CONSTRAINT fk_assignment_completions_enrollment
        FOREIGN KEY (class_id, student_id)
        REFERENCES class_enrollments(class_id, student_id) ON DELETE CASCADE
);

-- A small local demo account. Change this password after setup.
-- Username: demo
-- Password: study123
INSERT INTO users (username, email, full_name, role, password_hash, password_salt)
VALUES (
    'demo',
    'demo@prepwise.local',
    'Demo Student',
    'student',
    'afd01e9b842c392958b05453af9910035e4a4192699cd4f82ccb62e710382c29',
    'prepwise-demo-salt'
)
ON DUPLICATE KEY UPDATE username = VALUES(username);

INSERT INTO subjects (user_id, code, name, exam_date, difficulty)
SELECT id, 'CS101', 'Introduction to Programming', '2030-05-20', 'MEDIUM'
FROM users WHERE username = 'demo'
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO subjects (user_id, code, name, exam_date, difficulty)
SELECT id, 'MA101', 'Discrete Mathematics', '2030-05-25', 'HARD'
FROM users WHERE username = 'demo'
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO topics (user_id, subject_id, name, status)
SELECT u.id, s.id, 'Variables and data types', 'COMPLETED'
FROM users u JOIN subjects s ON s.user_id = u.id
WHERE u.username = 'demo' AND s.code = 'CS101'
AND NOT EXISTS (
    SELECT 1 FROM topics t
    WHERE t.user_id = u.id AND t.subject_id = s.id
      AND t.name = 'Variables and data types'
);

INSERT INTO topics (user_id, subject_id, name, status)
SELECT u.id, s.id, 'Loops and conditions', 'IN_PROGRESS'
FROM users u JOIN subjects s ON s.user_id = u.id
WHERE u.username = 'demo' AND s.code = 'CS101'
AND NOT EXISTS (
    SELECT 1 FROM topics t
    WHERE t.user_id = u.id AND t.subject_id = s.id
      AND t.name = 'Loops and conditions'
);

INSERT INTO study_sessions
    (user_id, subject_id, topic_name, start_at, duration_minutes, priority, notes, completed)
SELECT u.id, s.id, 'Variables and data types',
       '2026-01-10 10:00:00', 45, 'NORMAL', 'Sample completed session', TRUE
FROM users u JOIN subjects s ON s.user_id = u.id
WHERE u.username = 'demo' AND s.code = 'CS101'
AND NOT EXISTS (
    SELECT 1 FROM study_sessions x
    WHERE x.user_id = u.id AND x.subject_id = s.id
      AND x.topic_name = 'Variables and data types'
      AND x.start_at = '2026-01-10 10:00:00'
);

INSERT INTO study_sessions
    (user_id, subject_id, topic_name, start_at, duration_minutes, priority, notes, completed)
SELECT u.id, s.id, 'Loops and conditions',
       '2030-05-01 10:00:00', 60, 'HIGH', 'Sample pending session', FALSE
FROM users u JOIN subjects s ON s.user_id = u.id
WHERE u.username = 'demo' AND s.code = 'CS101'
AND NOT EXISTS (
    SELECT 1 FROM study_sessions x
    WHERE x.user_id = u.id AND x.subject_id = s.id
      AND x.topic_name = 'Loops and conditions'
      AND x.start_at = '2030-05-01 10:00:00'
);
