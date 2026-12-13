package prepwise.dao;

import prepwise.db.DBConnection;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Reads administrative summaries from persisted student and teacher records.
 */
public class AdminDAO {
    public Map<String, Object> getOverview() throws SQLException {
        String sql = """
                SELECT
                    (SELECT COUNT(*) FROM users WHERE role = 'student') AS students,
                    (SELECT COUNT(*) FROM users WHERE role = 'teacher') AS teachers,
                    (SELECT COUNT(*) FROM teacher_classes) AS classes,
                    (SELECT COUNT(*) FROM class_enrollments e
                     JOIN users u ON u.id = e.student_id AND u.role = 'student')
                         AS class_enrollments,
                    (SELECT COUNT(*) FROM subjects s JOIN users u ON u.id = s.user_id
                     WHERE u.role = 'student') AS student_subjects,
                    (SELECT COUNT(*) FROM topics t JOIN users u ON u.id = t.user_id
                     WHERE u.role = 'student') AS student_topics,
                    (SELECT COUNT(*) FROM topics t JOIN users u ON u.id = t.user_id
                     WHERE u.role = 'student' AND t.status = 'COMPLETED') AS completed_topics,
                    (SELECT COUNT(*) FROM study_sessions ss JOIN users u ON u.id = ss.user_id
                     WHERE u.role = 'student') AS study_sessions,
                    (SELECT COUNT(*) FROM study_sessions ss JOIN users u ON u.id = ss.user_id
                     WHERE u.role = 'student' AND ss.completed = TRUE) AS completed_sessions,
                    (SELECT COALESCE(SUM(ss.duration_minutes), 0)
                     FROM study_sessions ss JOIN users u ON u.id = ss.user_id
                     WHERE u.role = 'student' AND ss.completed = TRUE) AS study_minutes,
                    (SELECT COUNT(*) FROM assignments) AS assignments,
                    (SELECT COUNT(*) FROM assignments a
                     JOIN class_enrollments e ON e.class_id = a.class_id
                     JOIN users u ON u.id = e.student_id AND u.role = 'student')
                         AS assignment_slots,
                    (SELECT COUNT(*) FROM assignment_completions ac
                     JOIN users u ON u.id = ac.student_id AND u.role = 'student')
                         AS completed_assignments
                """;
        Map<String, Object> overview = new LinkedHashMap<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            if (!result.next()) {
                throw new SQLException("Could not read the administrative overview.");
            }
            overview.put("students", result.getLong("students"));
            overview.put("teachers", result.getLong("teachers"));
            overview.put("classes", result.getLong("classes"));
            overview.put("classEnrollments", result.getLong("class_enrollments"));
            overview.put("studentSubjects", result.getLong("student_subjects"));
            overview.put("studentTopics", result.getLong("student_topics"));
            overview.put("completedTopics", result.getLong("completed_topics"));
            overview.put("studySessions", result.getLong("study_sessions"));
            overview.put("completedSessions", result.getLong("completed_sessions"));
            overview.put("studyMinutes", result.getLong("study_minutes"));
            overview.put("assignments", result.getLong("assignments"));
            overview.put("assignmentSlots", result.getLong("assignment_slots"));
            overview.put("completedAssignments", result.getLong("completed_assignments"));
        }
        overview.put("studentsByGrade", findStudentsByGrade());
        overview.put("weeklyStudy", findWeeklyStudy());
        return overview;
    }

    public List<Map<String, Object>> findStudents() throws SQLException {
        String sql = """
                SELECT u.id, u.username, u.email, u.full_name, u.student_grade, u.created_at,
                       (SELECT COUNT(*) FROM class_enrollments e WHERE e.student_id = u.id)
                           AS class_count,
                       (SELECT COUNT(*) FROM subjects s WHERE s.user_id = u.id)
                           AS subject_count,
                       (SELECT COUNT(*) FROM topics t WHERE t.user_id = u.id)
                           AS topic_count,
                       (SELECT COUNT(*) FROM topics t
                        WHERE t.user_id = u.id AND t.status = 'COMPLETED')
                           AS completed_topic_count,
                       (SELECT COUNT(*) FROM study_sessions ss WHERE ss.user_id = u.id)
                           AS session_count,
                       (SELECT COUNT(*) FROM study_sessions ss
                        WHERE ss.user_id = u.id AND ss.completed = TRUE)
                           AS completed_session_count,
                       (SELECT COALESCE(SUM(ss.duration_minutes), 0)
                       FROM study_sessions ss
                       WHERE ss.user_id = u.id AND ss.completed = TRUE)
                           AS study_minutes
                FROM users u
                WHERE u.role = 'student'
                ORDER BY u.created_at DESC, u.id DESC
                """;
        List<Map<String, Object>> students = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                Map<String, Object> student = new LinkedHashMap<>();
                student.put("id", result.getLong("id"));
                student.put("username", result.getString("username"));
                student.put("email", result.getString("email"));
                student.put("fullName", result.getString("full_name"));
                student.put("studentGrade", result.getString("student_grade"));
                student.put("createdAt", result.getTimestamp("created_at").toInstant().toString());
                student.put("classCount", result.getLong("class_count"));
                student.put("subjectCount", result.getLong("subject_count"));
                student.put("topicCount", result.getLong("topic_count"));
                student.put("completedTopicCount", result.getLong("completed_topic_count"));
                student.put("sessionCount", result.getLong("session_count"));
                student.put("completedSessionCount", result.getLong("completed_session_count"));
                student.put("studyMinutes", result.getLong("study_minutes"));
                students.add(student);
            }
        }
        return students;
    }

    public Map<String, Object> getAcademicData() throws SQLException {
        Map<String, Object> academic = new LinkedHashMap<>();
        academic.put("subjects", findSubjects());
        academic.put("classes", findClasses());
        academic.put("assignments", findAssignments());
        return academic;
    }

    private List<Map<String, Object>> findSubjects() throws SQLException {
        String sql = """
                SELECT s.code, s.name,
                       COUNT(DISTINCT s.user_id) AS student_count,
                       COUNT(t.id) AS topic_count,
                       COUNT(CASE WHEN t.status = 'COMPLETED' THEN 1 END)
                           AS completed_topic_count
                FROM subjects s
                JOIN users u ON u.id = s.user_id AND u.role = 'student'
                LEFT JOIN topics t ON t.subject_id = s.id AND t.user_id = s.user_id
                GROUP BY s.code, s.name
                ORDER BY s.code, s.name
                """;
        List<Map<String, Object>> subjects = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                Map<String, Object> subject = new LinkedHashMap<>();
                subject.put("code", result.getString("code"));
                subject.put("name", result.getString("name"));
                subject.put("studentCount", result.getLong("student_count"));
                subject.put("topicCount", result.getLong("topic_count"));
                subject.put("completedTopicCount", result.getLong("completed_topic_count"));
                subjects.add(subject);
            }
        }
        return subjects;
    }

    private List<Map<String, Object>> findClasses() throws SQLException {
        String sql = """
                SELECT c.id, c.name, c.created_at, u.full_name AS teacher_name,
                       COUNT(DISTINCT student.id) AS student_count,
                       COUNT(DISTINCT a.id) AS assignment_count
                FROM teacher_classes c
                JOIN users u ON u.id = c.teacher_id AND u.role = 'teacher'
                LEFT JOIN class_enrollments e ON e.class_id = c.id
                LEFT JOIN users student ON student.id = e.student_id
                    AND student.role = 'student'
                LEFT JOIN assignments a ON a.class_id = c.id
                GROUP BY c.id, c.name, c.created_at, u.full_name
                ORDER BY c.created_at DESC
                """;
        List<Map<String, Object>> classes = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                Map<String, Object> classroom = new LinkedHashMap<>();
                classroom.put("id", result.getLong("id"));
                classroom.put("name", result.getString("name"));
                classroom.put("teacherName", result.getString("teacher_name"));
                classroom.put("studentCount", result.getLong("student_count"));
                classroom.put("assignmentCount", result.getLong("assignment_count"));
                classroom.put("createdAt", result.getTimestamp("created_at").toInstant().toString());
                classes.add(classroom);
            }
        }
        return classes;
    }

    private List<Map<String, Object>> findAssignments() throws SQLException {
        String sql = """
                SELECT a.id, a.title, a.description, a.due_date, c.name AS class_name,
                       u.full_name AS teacher_name,
                       (SELECT COUNT(*) FROM assignment_completions ac
                        JOIN users student ON student.id = ac.student_id
                            AND student.role = 'student'
                        WHERE ac.assignment_id = a.id) AS completed_count,
                       (SELECT COUNT(*) FROM class_enrollments e
                        JOIN users student ON student.id = e.student_id
                            AND student.role = 'student'
                        WHERE e.class_id = a.class_id) AS student_count
                FROM assignments a
                JOIN teacher_classes c ON c.id = a.class_id
                JOIN users u ON u.id = a.teacher_id AND u.role = 'teacher'
                ORDER BY a.due_date IS NULL, a.due_date, a.created_at DESC
                """;
        List<Map<String, Object>> assignments = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                Map<String, Object> assignment = new LinkedHashMap<>();
                assignment.put("id", result.getLong("id"));
                assignment.put("title", result.getString("title"));
                assignment.put("description", result.getString("description"));
                Date dueDate = result.getDate("due_date");
                assignment.put("dueDate", dueDate == null ? null : dueDate.toLocalDate().toString());
                assignment.put("className", result.getString("class_name"));
                assignment.put("teacherName", result.getString("teacher_name"));
                assignment.put("studentCount", result.getLong("student_count"));
                assignment.put("completedCount", result.getLong("completed_count"));
                assignments.add(assignment);
            }
        }
        return assignments;
    }

    private List<Map<String, Object>> findStudentsByGrade() throws SQLException {
        String sql = """
                SELECT COALESCE(NULLIF(student_grade, ''), 'Not provided') AS grade,
                       COUNT(*) AS student_count
                FROM users
                WHERE role = 'student'
                GROUP BY COALESCE(NULLIF(student_grade, ''), 'Not provided')
                ORDER BY grade
                """;
        List<Map<String, Object>> grades = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("grade", result.getString("grade"));
                item.put("studentCount", result.getLong("student_count"));
                grades.add(item);
            }
        }
        return grades;
    }

    private List<Map<String, Object>> findWeeklyStudy() throws SQLException {
        String sql = """
                SELECT DATE(ss.start_at) AS study_date,
                       COUNT(*) AS session_count,
                       SUM(ss.duration_minutes) AS study_minutes
                FROM study_sessions ss
                JOIN users u ON u.id = ss.user_id AND u.role = 'student'
                WHERE ss.start_at >= CURRENT_DATE - INTERVAL 6 DAY
                  AND ss.completed = TRUE
                GROUP BY DATE(ss.start_at)
                ORDER BY study_date
                """;
        List<Map<String, Object>> days = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("date", result.getDate("study_date").toLocalDate().toString());
                item.put("sessionCount", result.getLong("session_count"));
                item.put("studyMinutes", result.getLong("study_minutes"));
                days.add(item);
            }
        }
        return days;
    }
}
