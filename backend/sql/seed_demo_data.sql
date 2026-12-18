-- Demo credentials for both accounts: study123
SET @demo_password = 'study123';
SET @demo_teacher_salt = LOWER(HEX(RANDOM_BYTES(16)));
SET @demo_student_salt = LOWER(HEX(RANDOM_BYTES(16)));

INSERT INTO users
    (username, email, full_name, role, student_grade, password_hash, password_salt)
SELECT
    'prepwise_demo_teacher',
    'prepwise_demo_teacher@prepwise.local',
    'PrepWise Demo Teacher',
    'teacher',
    NULL,
    LOWER(SHA2(CONCAT(@demo_teacher_salt, @demo_password), 256)),
    @demo_teacher_salt
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE username = 'prepwise_demo_teacher'
);

INSERT INTO users
    (username, email, full_name, role, student_grade, password_hash, password_salt)
SELECT
    'prepwise_demo_student',
    'prepwise_demo_student@prepwise.local',
    'PrepWise Demo Student',
    'student',
    'Year 2',
    LOWER(SHA2(CONCAT(@demo_student_salt, @demo_password), 256)),
    @demo_student_salt
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE username = 'prepwise_demo_student'
);

INSERT INTO subjects (user_id, code, name, exam_date, difficulty)
SELECT u.id, 'BIO101', 'Biology Foundations', '2027-01-20', 'MEDIUM'
FROM users u
WHERE u.username = 'prepwise_demo_student'
  AND NOT EXISTS (
      SELECT 1 FROM subjects s
      WHERE s.user_id = u.id AND s.code = 'BIO101'
  );

INSERT INTO topics (user_id, subject_id, name, status)
SELECT u.id, s.id, 'Cells and Organelles', 'COMPLETED'
FROM users u
JOIN subjects s ON s.user_id = u.id AND s.code = 'BIO101'
WHERE u.username = 'prepwise_demo_student'
  AND NOT EXISTS (
      SELECT 1 FROM topics t
      WHERE t.user_id = u.id
        AND t.subject_id = s.id
        AND t.name = 'Cells and Organelles'
  );

INSERT INTO topics (user_id, subject_id, name, status)
SELECT u.id, s.id, 'Genetics and Inheritance', 'IN_PROGRESS'
FROM users u
JOIN subjects s ON s.user_id = u.id AND s.code = 'BIO101'
WHERE u.username = 'prepwise_demo_student'
  AND NOT EXISTS (
      SELECT 1 FROM topics t
      WHERE t.user_id = u.id
        AND t.subject_id = s.id
        AND t.name = 'Genetics and Inheritance'
  );

INSERT INTO study_sessions
    (user_id, subject_id, topic_name, start_at, duration_minutes, priority, notes, completed)
SELECT u.id, s.id, 'Cells and Organelles',
       '2026-12-10 10:00:00', 45, 'NORMAL',
       'Review cell structures and their functions.', TRUE
FROM users u
JOIN subjects s ON s.user_id = u.id AND s.code = 'BIO101'
WHERE u.username = 'prepwise_demo_student'
  AND NOT EXISTS (
      SELECT 1 FROM study_sessions ss
      WHERE ss.user_id = u.id
        AND ss.subject_id = s.id
        AND ss.topic_name = 'Cells and Organelles'
        AND ss.start_at = '2026-12-10 10:00:00'
  );

INSERT INTO study_sessions
    (user_id, subject_id, topic_name, start_at, duration_minutes, priority, notes, completed)
SELECT u.id, s.id, 'Genetics and Inheritance',
       '2026-12-20 14:00:00', 60, 'HIGH',
       'Practice inheritance patterns and genetics problems.', FALSE
FROM users u
JOIN subjects s ON s.user_id = u.id AND s.code = 'BIO101'
WHERE u.username = 'prepwise_demo_student'
  AND NOT EXISTS (
      SELECT 1 FROM study_sessions ss
      WHERE ss.user_id = u.id
        AND ss.subject_id = s.id
        AND ss.topic_name = 'Genetics and Inheritance'
        AND ss.start_at = '2026-12-20 14:00:00'
  );

INSERT INTO teacher_classes (teacher_id, name, join_code)
SELECT u.id, 'PrepWise Biology Demo Class', 'PWSEED26'
FROM users u
WHERE u.username = 'prepwise_demo_teacher'
  AND NOT EXISTS (
      SELECT 1 FROM teacher_classes c
      WHERE c.teacher_id = u.id AND c.name = 'PrepWise Biology Demo Class'
  );

INSERT INTO class_enrollments (class_id, student_id)
SELECT c.id, s.id
FROM teacher_classes c
JOIN users t ON t.id = c.teacher_id
JOIN users s ON s.username = 'prepwise_demo_student' AND s.role = 'student'
WHERE t.username = 'prepwise_demo_teacher'
  AND c.name = 'PrepWise Biology Demo Class'
  AND NOT EXISTS (
      SELECT 1 FROM class_enrollments e
      WHERE e.class_id = c.id AND e.student_id = s.id
  );

INSERT INTO assignments (class_id, teacher_id, title, description, due_date)
SELECT c.id, t.id, 'Cell Structure Worksheet',
       'Label a cell diagram and explain the function of each organelle.',
       '2027-01-15'
FROM teacher_classes c
JOIN users t ON t.id = c.teacher_id
WHERE t.username = 'prepwise_demo_teacher'
  AND c.name = 'PrepWise Biology Demo Class'
  AND NOT EXISTS (
      SELECT 1 FROM assignments a
      WHERE a.class_id = c.id AND a.title = 'Cell Structure Worksheet'
  );

INSERT INTO assignment_completions (assignment_id, class_id, student_id)
SELECT a.id, a.class_id, e.student_id
FROM assignments a
JOIN teacher_classes c ON c.id = a.class_id
JOIN users t ON t.id = c.teacher_id
JOIN users s ON s.username = 'prepwise_demo_student' AND s.role = 'student'
JOIN class_enrollments e ON e.class_id = c.id AND e.student_id = s.id
WHERE t.username = 'prepwise_demo_teacher'
  AND c.name = 'PrepWise Biology Demo Class'
  AND a.title = 'Cell Structure Worksheet'
  AND NOT EXISTS (
      SELECT 1 FROM assignment_completions ac
      WHERE ac.assignment_id = a.id AND ac.student_id = s.id
  );
