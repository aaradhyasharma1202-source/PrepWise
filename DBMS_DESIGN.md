# PrepWise DBMS Design

This design documents the active MySQL schema defined in [`backend/sql/schema.sql`](backend/sql/schema.sql). It contains the eight tables used for accounts, student study planning, teacher classes, and assignments.

## Introduction

PrepWise is an academic planning and progress-tracking application designed to help students organize their studies and help teachers manage classroom work. Students can maintain subject and exam information, divide subjects into topics, schedule study sessions, and track their learning progress. Teachers can create classes, enroll students, publish assignments, and monitor assignment completion. The system also provides administrative functionality for managing users and reviewing platform activity.

The database is implemented in MySQL as a relational schema comprising eight tables: `users`, `subjects`, `topics`, `study_sessions`, `teacher_classes`, `class_enrollments`, `assignments`, and `assignment_completions`. Primary keys uniquely identify records, while foreign keys define relationships and maintain referential integrity. Unique constraints prevent duplicate values where required, and cascading delete rules remove dependent records when their parent records are deleted. The schema therefore supports PrepWise's academic planning and classroom workflows while keeping related data consistently linked.

| Tables | Keys and Columns | Purpose |
|---|---|---|
| `users` | **PK:** `id BIGINT`<br>**Unique:** `username VARCHAR(60)`, `email VARCHAR(254)` (nullable)<br>`full_name VARCHAR(120)`, `role ENUM('student', 'teacher', 'admin')`, `student_grade VARCHAR(80)` (nullable), `password_hash CHAR(64)`, `password_salt VARCHAR(64)`, `created_at TIMESTAMP` | Stores account identity, profile, role, and salted password hash for every student, teacher, and admin. |
| `subjects` | **PK:** `id BIGINT`<br>**FK:** `user_id` → `users.id` (`ON DELETE CASCADE`)<br>**Unique:** (`user_id`, `code`), (`id`, `user_id`)<br>`code VARCHAR(20)`, `name VARCHAR(120)`, `exam_date DATE`, `difficulty ENUM('EASY', 'MEDIUM', 'HARD')` | Stores each student's subjects, exam dates, and difficulty. The per-user code constraint prevents duplicate subject codes for the same student. |
| `topics` | **PK:** `id BIGINT`<br>**Composite FK:** (`subject_id`, `user_id`) → `subjects(id, user_id)` (`ON DELETE CASCADE`)<br>**Unique:** (`id`, `user_id`)<br>`name VARCHAR(120)`, `status ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')` | Breaks a subject into learning topics and records each topic's progress state. Including the owner in the foreign key ensures a topic belongs to the same student as its subject. |
| `study_sessions` | **PK:** `id BIGINT`<br>**Composite FK:** (`subject_id`, `user_id`) → `subjects(id, user_id)` (`ON DELETE CASCADE`)<br>**Check:** `duration_minutes > 0`<br>`topic_name VARCHAR(120)`, `start_at DATETIME`, `duration_minutes INT`, `priority ENUM('LOW', 'NORMAL', 'HIGH')`, `notes VARCHAR(500)`, `completed BOOLEAN` | Stores planned and completed study sessions, including schedule, duration, priority, notes, and completion state. |
| `teacher_classes` | **PK:** `id BIGINT`<br>**FK:** `teacher_id` → `users.id` (`ON DELETE CASCADE`)<br>**Unique:** `join_code CHAR(8)`, (`id`, `teacher_id`)<br>`name VARCHAR(120)`, `created_at TIMESTAMP` | Stores classes created by teachers and their unique student enrollment codes. |
| `class_enrollments` | **Composite PK:** (`class_id`, `student_id`)<br>**FK:** `class_id` → `teacher_classes.id` (`ON DELETE CASCADE`)<br>**FK:** `student_id` → `users.id` (`ON DELETE CASCADE`)<br>`joined_at TIMESTAMP`<br>**Index:** `student_id` | Implements the many-to-many relationship between classes and students, prevents duplicate enrollment, and records when a student joined. |
| `assignments` | **PK:** `id BIGINT`<br>**Composite FK:** (`class_id`, `teacher_id`) → `teacher_classes(id, teacher_id)` (`ON DELETE CASCADE`)<br>**Unique:** (`id`, `class_id`)<br>`title VARCHAR(160)`, `description VARCHAR(2000)`, `due_date DATE` (nullable), `created_at TIMESTAMP`<br>**Index:** (`teacher_id`, `class_id`) | Stores assignments published by a teacher for a class, including instructions and an optional due date. The composite foreign key ensures the assignment's teacher owns its class. |
| `assignment_completions` | **Composite PK:** (`assignment_id`, `student_id`)<br>**Composite FK:** (`assignment_id`, `class_id`) → `assignments(id, class_id)` (`ON DELETE CASCADE`)<br>**Composite FK:** (`class_id`, `student_id`) → `class_enrollments(class_id, student_id)` (`ON DELETE CASCADE`)<br>`completed_at TIMESTAMP` | Records which enrolled students completed which class assignments, with one completion per student and assignment. The foreign keys ensure the assignment and student belong to the same class. |

## Relationship Summary

- One user can own multiple subjects and study sessions.
- One subject can contain multiple topics and study sessions.
- One teacher can create multiple classes; each class can have many enrolled students.
- `class_enrollments` connects students and classes.
- One class can have multiple assignments.
- `assignment_completions` connects assignments to enrolled students and records completion.
- Foreign keys use cascading deletes so dependent records are removed when their parent account, subject, class, enrollment, or assignment is deleted.

## Notes

- The schema uses MySQL data types and constraints.
- `database/schema.sql` describes an earlier student-study schema. For the current application tables and relationships, use `backend/sql/schema.sql`.
- Roles are stored on `users`; the schema does not itself enforce that a class owner has the `teacher` role or that an enrollment user has the `student` role. Application logic is responsible for role checks.