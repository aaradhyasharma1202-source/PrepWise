package prepwise.dao;

import prepwise.db.DBConnection;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.time.LocalDate;

/**
 * Stores teacher classes, enrollments, and assignments.
 */
public class TeacherDAO {
    public boolean ownsClass(long teacherId, long classId) throws SQLException {
        String sql = "SELECT 1 FROM teacher_classes WHERE id = ? AND teacher_id = ?";
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, classId);
            statement.setLong(2, teacherId);
            try (ResultSet result = statement.executeQuery()) {
                return result.next();
            }
        }
    }

    public int countStudentsForClass(long teacherId, long classId) throws SQLException {
        String sql = """
                SELECT COUNT(DISTINCT u.id) AS student_count
                FROM teacher_classes c
                LEFT JOIN class_enrollments e ON e.class_id = c.id
                LEFT JOIN users u ON u.id = e.student_id AND u.role = 'student'
                WHERE c.id = ? AND c.teacher_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, classId);
            statement.setLong(2, teacherId);
            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    return 0;
                }
                return result.getInt("student_count");
            }
        }
    }

    public long createClass(long teacherId, String name, String joinCode) throws SQLException {
        String sql = "INSERT INTO teacher_classes (teacher_id, name, join_code) VALUES (?, ?, ?)";
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setLong(1, teacherId);
            statement.setString(2, name);
            statement.setString(3, joinCode);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
        }
        throw new SQLException("Could not create the class.");
    }

    public List<Map<String, Object>> findClassesForTeacher(long teacherId) throws SQLException {
        String sql = """
                SELECT c.id, c.name, c.join_code, c.created_at,
                       COUNT(DISTINCT student.id) AS student_count
                FROM teacher_classes c
                LEFT JOIN class_enrollments e ON e.class_id = c.id
                LEFT JOIN users student ON student.id = e.student_id
                    AND student.role = 'student'
                WHERE c.teacher_id = ?
                GROUP BY c.id, c.name, c.join_code, c.created_at
                ORDER BY c.created_at DESC
                """;
        List<Map<String, Object>> classes = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, teacherId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", result.getLong("id"));
                    item.put("name", result.getString("name"));
                    item.put("joinCode", result.getString("join_code"));
                    item.put("studentCount", result.getInt("student_count"));
                    item.put("createdAt", result.getTimestamp("created_at").toInstant().toString());
                    classes.add(item);
                }
            }
        }
        return classes;
    }

    public List<Map<String, Object>> findStudentsForClass(long teacherId, long classId)
            throws SQLException {
        String sql = """
                SELECT u.id, u.username, u.email, u.full_name, u.student_grade,
                       (SELECT COUNT(*) FROM subjects s WHERE s.user_id = u.id) AS subject_count,
                       (SELECT COUNT(*) FROM topics t WHERE t.user_id = u.id) AS topic_count,
                       (SELECT COUNT(*) FROM topics t
                        WHERE t.user_id = u.id AND t.status = 'COMPLETED') AS completed_topic_count,
                       (SELECT COUNT(*) FROM study_sessions ss
                        WHERE ss.user_id = u.id) AS study_session_count,
                       (SELECT COUNT(*) FROM study_sessions ss
                        WHERE ss.user_id = u.id AND ss.completed = TRUE) AS completed_session_count
                FROM class_enrollments e
                JOIN teacher_classes c ON c.id = e.class_id
                JOIN users u ON u.id = e.student_id
                WHERE c.id = ? AND c.teacher_id = ? AND u.role = 'student'
                ORDER BY u.full_name, u.username
                """;
        List<Map<String, Object>> students = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, classId);
            statement.setLong(2, teacherId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", result.getLong("id"));
                    item.put("username", result.getString("username"));
                    item.put("email", result.getString("email"));
                    item.put("fullName", result.getString("full_name"));
                    item.put("studentGrade", result.getString("student_grade"));
                    item.put("subjectCount", result.getInt("subject_count"));
                    item.put("topicCount", result.getInt("topic_count"));
                    item.put("completedTopicCount", result.getInt("completed_topic_count"));
                    item.put("studySessionCount", result.getInt("study_session_count"));
                    item.put("completedSessionCount", result.getInt("completed_session_count"));
                    students.add(item);
                }
            }
        }
        return students;
    }

    public Map<String, Object> joinClass(long studentId, String joinCode) throws SQLException {
        String lookupSql = """
                SELECT id, name
                FROM teacher_classes
                WHERE join_code = ?
                """;
        String enrollSql = """
                INSERT INTO class_enrollments (class_id, student_id)
                VALUES (?, ?)
                ON DUPLICATE KEY UPDATE class_id = VALUES(class_id)
                """;
        try (Connection connection = DBConnection.getConnection()) {
            long classId;
            String className;
            try (PreparedStatement lookup = connection.prepareStatement(lookupSql)) {
                lookup.setString(1, joinCode);
                try (ResultSet result = lookup.executeQuery()) {
                    if (!result.next()) {
                        return null;
                    }
                    classId = result.getLong("id");
                    className = result.getString("name");
                }
            }
            try (PreparedStatement enroll = connection.prepareStatement(enrollSql)) {
                enroll.setLong(1, classId);
                enroll.setLong(2, studentId);
                enroll.executeUpdate();
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", classId);
            item.put("name", className);
            return item;
        }
    }

    public List<Map<String, Object>> findClassesForStudent(long studentId) throws SQLException {
        String sql = """
                SELECT c.id, c.name, u.full_name AS teacher_name, e.joined_at
                FROM class_enrollments e
                JOIN teacher_classes c ON c.id = e.class_id
                JOIN users u ON u.id = c.teacher_id
                WHERE e.student_id = ? AND u.role = 'teacher'
                ORDER BY e.joined_at DESC
                """;
        List<Map<String, Object>> classes = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, studentId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", result.getLong("id"));
                    item.put("name", result.getString("name"));
                    item.put("teacherName", result.getString("teacher_name"));
                    item.put("joinedAt", result.getTimestamp("joined_at").toInstant().toString());
                    classes.add(item);
                }
            }
        }
        return classes;
    }

    public long createAssignment(long teacherId, long classId, String title,
                                 String description, LocalDate dueDate) throws SQLException {
        String sql = """
                INSERT INTO assignments (class_id, teacher_id, title, description, due_date)
                SELECT id, teacher_id, ?, ?, ?
                FROM teacher_classes
                WHERE id = ? AND teacher_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, title);
            statement.setString(2, description);
            if (dueDate == null) {
                statement.setDate(3, null);
            } else {
                statement.setDate(3, Date.valueOf(dueDate));
            }
            statement.setLong(4, classId);
            statement.setLong(5, teacherId);
            if (statement.executeUpdate() == 0) {
                return 0;
            }
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
        }
        throw new SQLException("Could not create the assignment.");
    }

    public boolean updateAssignment(long teacherId, long classId, long assignmentId,
                                    String title, String description, LocalDate dueDate)
            throws SQLException {
        String sql = """
                UPDATE assignments
                SET title = ?, description = ?, due_date = ?
                WHERE id = ? AND class_id = ? AND teacher_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, title);
            statement.setString(2, description);
            if (dueDate == null) {
                statement.setDate(3, null);
            } else {
                statement.setDate(3, Date.valueOf(dueDate));
            }
            statement.setLong(4, assignmentId);
            statement.setLong(5, classId);
            statement.setLong(6, teacherId);
            if (statement.executeUpdate() > 0) {
                return true;
            }
        }
        String existsSql = """
                SELECT 1 FROM assignments
                WHERE id = ? AND class_id = ? AND teacher_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(existsSql)) {
            statement.setLong(1, assignmentId);
            statement.setLong(2, classId);
            statement.setLong(3, teacherId);
            try (ResultSet result = statement.executeQuery()) {
                return result.next();
            }
        }
    }

    public boolean deleteAssignment(long teacherId, long classId, long assignmentId)
            throws SQLException {
        String sql = """
                DELETE FROM assignments
                WHERE id = ? AND class_id = ? AND teacher_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, assignmentId);
            statement.setLong(2, classId);
            statement.setLong(3, teacherId);
            return statement.executeUpdate() == 1;
        }
    }

    public List<Map<String, Object>> findAssignmentsForTeacherClass(
            long teacherId, long classId) throws SQLException {
        String sql = """
                SELECT a.id, a.title, a.description, a.due_date, a.created_at,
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
                WHERE a.class_id = ? AND a.teacher_id = ? AND c.teacher_id = ?
                ORDER BY a.due_date IS NULL, a.due_date, a.created_at DESC
                """;
        List<Map<String, Object>> assignments = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, classId);
            statement.setLong(2, teacherId);
            statement.setLong(3, teacherId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", result.getLong("id"));
                    item.put("title", result.getString("title"));
                    item.put("description", result.getString("description"));
                    Date dueDate = result.getDate("due_date");
                    item.put("dueDate", dueDate == null ? null : dueDate.toLocalDate().toString());
                    item.put("completedCount", result.getInt("completed_count"));
                    item.put("createdAt", result.getTimestamp("created_at").toInstant().toString());
                    assignments.add(item);
                }
            }
        }
        return assignments;
    }

    public List<Map<String, Object>> findAssignmentsForStudent(long studentId)
            throws SQLException {
        String sql = """
                SELECT a.id, a.title, a.description, a.due_date, c.name AS class_name,
                       u.full_name AS teacher_name, ac.assignment_id IS NOT NULL AS completed
                FROM class_enrollments e
                JOIN assignments a ON a.class_id = e.class_id
                JOIN teacher_classes c ON c.id = a.class_id
                JOIN users u ON u.id = c.teacher_id
                LEFT JOIN assignment_completions ac
                    ON ac.assignment_id = a.id AND ac.class_id = a.class_id
                    AND ac.student_id = e.student_id
                WHERE e.student_id = ?
                ORDER BY a.due_date IS NULL, a.due_date, a.created_at DESC
                """;
        List<Map<String, Object>> assignments = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, studentId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", result.getLong("id"));
                    item.put("title", result.getString("title"));
                    item.put("description", result.getString("description"));
                    Date dueDate = result.getDate("due_date");
                    item.put("dueDate", dueDate == null ? null : dueDate.toLocalDate().toString());
                    item.put("className", result.getString("class_name"));
                    item.put("teacherName", result.getString("teacher_name"));
                    item.put("completed", result.getBoolean("completed"));
                    assignments.add(item);
                }
            }
        }
        return assignments;
    }

    public boolean completeAssignment(long studentId, long assignmentId) throws SQLException {
        String sql = """
                INSERT INTO assignment_completions (assignment_id, class_id, student_id)
                SELECT a.id, a.class_id, ?
                FROM assignments a
                JOIN class_enrollments e ON e.class_id = a.class_id AND e.student_id = ?
                WHERE a.id = ?
                ON DUPLICATE KEY UPDATE completed_at = CURRENT_TIMESTAMP
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, studentId);
            statement.setLong(2, studentId);
            statement.setLong(3, assignmentId);
            return statement.executeUpdate() > 0;
        }
    }
}
