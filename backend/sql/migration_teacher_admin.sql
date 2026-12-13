USE prepwise;

ALTER TABLE users
    ADD COLUMN email VARCHAR(254) NULL,
    ADD COLUMN full_name VARCHAR(120) NOT NULL DEFAULT '',
    ADD COLUMN role ENUM('student', 'teacher', 'admin') NOT NULL DEFAULT 'student',
    ADD COLUMN student_grade VARCHAR(80) NULL,
    ADD UNIQUE KEY unique_user_email (email);

UPDATE users
SET full_name = username
WHERE full_name = '';

CREATE TABLE teacher_classes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    join_code CHAR(8) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_class_id_teacher (id, teacher_id),
    CONSTRAINT fk_teacher_classes_teacher
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE class_enrollments (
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

CREATE TABLE assignments (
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

CREATE TABLE assignment_completions (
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
