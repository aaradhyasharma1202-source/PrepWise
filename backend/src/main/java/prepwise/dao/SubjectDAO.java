package prepwise.dao;

import prepwise.db.DBConnection;
import prepwise.model.Subject;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Performs user-scoped subject database operations.
 */
public class SubjectDAO {
    public List<Subject> findAll(long userId) throws SQLException {
        String sql = """
                SELECT id, user_id, code, name, exam_date, difficulty
                FROM subjects
                WHERE user_id = ?
                ORDER BY exam_date, code
                """;
        List<Subject> subjects = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    subjects.add(readSubject(result));
                }
            }
        }
        return subjects;
    }

    public Subject findByCode(long userId, String code) throws SQLException {
        String sql = """
                SELECT id, user_id, code, name, exam_date, difficulty
                FROM subjects
                WHERE user_id = ? AND code = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setString(2, code);
            try (ResultSet result = statement.executeQuery()) {
                return result.next() ? readSubject(result) : null;
            }
        }
    }

    public Subject findById(long userId, long subjectId) throws SQLException {
        String sql = """
                SELECT id, user_id, code, name, exam_date, difficulty
                FROM subjects
                WHERE user_id = ? AND id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setLong(2, subjectId);
            try (ResultSet result = statement.executeQuery()) {
                return result.next() ? readSubject(result) : null;
            }
        }
    }

    public long create(long userId, String code, String name,
                       LocalDate examDate, String difficulty) throws SQLException {
        String sql = """
                INSERT INTO subjects (user_id, code, name, exam_date, difficulty)
                VALUES (?, ?, ?, ?, ?)
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setLong(1, userId);
            statement.setString(2, code);
            statement.setString(3, name);
            statement.setDate(4, Date.valueOf(examDate));
            statement.setString(5, difficulty);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
        }
        throw new SQLException("Could not add the subject.");
    }

    private Subject readSubject(ResultSet result) throws SQLException {
        return new Subject(
                result.getLong("id"),
                result.getLong("user_id"),
                result.getString("code"),
                result.getString("name"),
                result.getDate("exam_date").toLocalDate(),
                result.getString("difficulty")
        );
    }
}
