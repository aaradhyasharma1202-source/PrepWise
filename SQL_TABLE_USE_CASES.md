# PrepWise SQL Table Use Cases

This document describes the tables used by the PrepWise application. The authoritative runtime database schema is in `backend/sql/schema.sql`; the migration file adds the role, teacher-class, assignment, and completion features. The schema in `database/schema.sql` contains an earlier or reference version of the student study tables.

## 1. User Account and Role Management

### Table: `users`

**Full problem statement**

PrepWise needs one central account record for every student, teacher, and administrator. The system must identify users with a unique username and optional unique email address, securely store login credentials, preserve profile information, and control access according to the user's role. It must also retain the student's grade when applicable and remove the user's personal subjects, study sessions, classes, enrollments, and assignments when the account is deleted. Each user is therefore an actor that owns or participates in nearly every other part of the system.

**Use case**

- Register and authenticate a student, teacher, or administrator.
- Store a password as a salted SHA-256 hash rather than a plain-text password.
- Display the user's full name and role.
- Record the student's grade for academic reporting.
- Determine whether an authenticated user can access student, teacher, or admin features.
- Support account administration, student/teacher lists, and role-based dashboard statistics.
- Enforce unique usernames and email addresses.

**Important relationships**

- Owns subjects and study sessions.
- Owns teacher classes when the role is `teacher`.
- Participates in teacher classes when the role is `student`.
- Completes assignments as a student.

---

## 2. Subject Planning

### Table: `subjects`

**Full problem statement**

Students need to organize their preparation by academic subject. A subject must belong to exactly one student, have a short unique code within that student's account, and include the name, exam date, and difficulty level. PrepWise must prevent one user from creating duplicate codes, associate each subject with only the topics and study sessions owned by the same user, and remove all dependent preparation data if the subject is deleted. The application must also support listing subjects in exam-date order and comparing how much work remains for each subject.

**Use case**

- Create subjects such as `CS101 - Introduction to Programming`.
- Store exam dates for countdowns and upcoming-exam views.
- Categorize a subject as easy, medium, or hard.
- Give each student a private subject list.
- Retrieve the subjects owned by an authenticated student.
- Calculate the number of topics and completed topics in a subject.
- Delete all of a subject's topics and study sessions when appropriate.

**Important relationships**

- References `users(id)` through `user_id`.
- Has many topics.
- Has many study sessions.

---

## 3. Topic and Learning-Progress Tracking

### Table: `topics`

**Full problem statement**

A student needs to break each subject into manageable learning topics and monitor progress for every topic. Each topic must belong to a subject owned by the same student and must be in a valid state: not started, in progress, or completed. PrepWise must provide a simple way to add, view, rename or update, delete, and recalculate topic status while preventing a topic from being associated with another student's subject. If a subject is deleted, all of its topics must be removed automatically.

**Use case**

- Add topics such as "Variables and Data Types" under a programming subject.
- Display a subject's topic list.
- Update a topic from `NOT_STARTED` to `IN_PROGRESS` or `COMPLETED`.
- Calculate overall and subject-level completion rates.
- Count completed topics for progress reports and admin dashboards.
- Preserve topic ownership alongside subject ownership.

**Important relationships**

- References `subjects(id, user_id)` together with `user_id` to verify that the topic owner matches the subject owner.
- Does not directly store assignment or study-session completion records.

---

## 4. Study Session Scheduling and Completion

### Table: `study_sessions`

**Full problem statement**

Students need to plan and record focused study sessions linked to their subjects. A session must belong to the same student and subject, include a topic name, start date and time, duration, priority, optional notes, and completion state. PrepWise must prevent zero or negative durations, show today's and future sessions in the planner, support completion toggles, calculate completed study time, and distinguish a planned session from a completed one. Deleting the student or subject must remove the corresponding sessions.

**Use case**

- Schedule a 60-minute high-priority study session.
- Display sessions by date and start time on the dashboard and planner.
- Add notes to a session.
- Mark a planned session as completed.
- Toggle a session between completed and not completed.
- Calculate daily and weekly study hours.
- Count completed sessions for progress and analytics.
- Group sessions with their subject names and codes.

**Important relationships**

- References `users(id)` indirectly through `user_id`.
- References `subjects(id, user_id)` together with `user_id`.
- `topic_name` records the planned topic as text so sessions remain meaningful even if a topic record changes.

---

## 5. Teacher Class Management

### Table: `teacher_classes`

**Full problem statement**

Teachers need a way to create named classes and let students join those classes. PrepWise must associate each class with a single teacher, generate or store a unique eight-character join code, preserve the class creation date, and remove the class's enrollments and assignments if the class is deleted. The system must also prevent class IDs from being reassigned to a teacher and support joining, listing, and managing one or more classes.

**Use case**

- Allow a teacher to create a class.
- Generate a unique join code for students.
- Let a student find a class and join by join code.
- Display a teacher's class list and student count.
- Show the classes in which a student is enrolled.
- Cascade class deletion to enrollments and assignments.
- Support admin reporting on all classes.

**Important relationships**

- References `users(id)` through `teacher_id`.
- Has many class enrollments.
- Has many assignments.

---

## 6. Student Class Enrollment

### Table: `class_enrollments`

**Full problem statement**

Students must be able to join teacher-created classes, and PrepWise must track membership without allowing duplicate enrollment of the same student in the same class. A record needs to connect a valid class and a valid student and record when enrollment occurred. The system must reject or ignore duplicate joins, allow joined classes to be retrieved for a student, allow the teacher to retrieve class members, and remove enrollment records if the class or student is deleted.

**Use case**

- Add a student to a class by join code.
- Prevent a student from joining the same class twice.
- Identify all students enrolled in a teacher's class.
- Identify all classes joined by a student.
- Calculate class enrollment counts.
- Act as the membership gate for assignment visibility and assignment completion.
- Support removal of a user's enrollment when the account is deleted.

**Important relationships**

- Composite primary key: (`class_id`, `student_id`).
- References `teacher_classes(id)`.
- References `users(id)` for the student.
- Supports assignment completion records through the class/student relationship.

---

## 7. Assignment Distribution

### Table: `assignments`

**Full problem statement**

Teachers need to publish work for an entire class. Each assignment must belong to a specific class and the teacher who owns that class, and it must have a title, description, optional due date, and creation date. PrepWise must prevent assignments from being mismatched with a teacher or class, allow teachers to create, view, update, and delete assignments, and ensure assignment records are removed when their class is deleted. Students should see only the assignments from classes in which they are enrolled.

**Use case**

- Create an assignment with a title and detailed instructions.
- Set an optional due date.
- Let a teacher manage assignments for a class.
- Display assignments to enrolled students.
- Report assignment counts by class.
- Calculate how many students have completed each assignment.
- Track assignments for teacher and admin dashboards.

**Important relationships**

- References `teacher_classes(id, teacher_id)` through `class_id, teacher_id`.
- Has one or many completion records, one per completed student assignment.

---

## 8. Assignment Completion Tracking

### Table: `assignment_completions`

**Full problem statement**

Students need to mark assignments as completed, and teachers need to verify completion by class. PrepWise must ensure that a student can complete only an assignment in a class to which the student belongs, record the completion date, and prevent duplicate completion records for the same student and assignment. The system must also remove completion records if the assignment, class, enrollment, or user is deleted and calculate completed and outstanding assignments for each class or student.

**Use case**

- Mark an assignment complete for a student.
- Prevent duplicate completion submissions.
- Record the time at which work was marked complete.
- Show a student whether an assignment is complete.
- Display completion totals and percentages to a teacher.
- Produce admin counts of completed assignment submissions.
- Allow the student to restore or update the completion timestamp for an existing completion.

**Important relationships**

- Composite key context: `assignment_id` and `student_id`.
- References `assignments(id, class_id)`.
- References `class_enrollments(class_id, student_id)`.
- References the student indirectly through the enrollment and user records.
