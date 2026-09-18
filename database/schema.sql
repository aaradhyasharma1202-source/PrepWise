-- PrepWise Database Schema
-- Designed for MySQL / PostgreSQL

-- Users
CREATE TABLE users (
    user_id       INT PRIMARY KEY AUTO_INCREMENT,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subjects
CREATE TABLE subjects (
    subject_id    INT PRIMARY KEY AUTO_INCREMENT,
    user_id       INT NOT NULL,
    name          VARCHAR(50) NOT NULL,
    full_name     VARCHAR(200),
    code          VARCHAR(20),
    exam_date     DATE,
    difficulty    ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Topics
CREATE TABLE topics (
    topic_id      INT PRIMARY KEY AUTO_INCREMENT,
    subject_id    INT NOT NULL,
    name          VARCHAR(200) NOT NULL,
    status        ENUM('not-started', 'in-progress', 'completed') DEFAULT 'not-started',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE
);

-- Study Sessions
CREATE TABLE study_sessions (
    session_id    INT PRIMARY KEY AUTO_INCREMENT,
    user_id       INT NOT NULL,
    subject_id    INT NOT NULL,
    topic_id      INT,
    topic_name    VARCHAR(200),
    session_date  DATETIME NOT NULL,
    duration      INT NOT NULL DEFAULT 60,       -- in minutes
    priority      ENUM('Low', 'Normal', 'High') DEFAULT 'Normal',
    notes         TEXT,
    completed     BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
    FOREIGN KEY (topic_id) REFERENCES topics(topic_id) ON DELETE SET NULL
);
