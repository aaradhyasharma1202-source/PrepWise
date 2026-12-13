package prepwise.dao;

import prepwise.db.DBConnection;
import prepwise.model.User;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Reads and writes account records using JDBC.
 */
public class UserDAO {
    public User findById(long userId) throws SQLException {
        String sql = selectColumns() + " WHERE id = ?";
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    return null;
                }
                return readUser(result);
            }
        }
    }

    public User findByUsername(String username) throws SQLException {
        return findByLogin(username);
    }

    public User findByLogin(String identifier) throws SQLException {
        String sql = selectColumns() + " WHERE username = ? OR email = ? LIMIT 1";
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, identifier);
            statement.setString(2, identifier);
            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    return null;
                }
                return readUser(result);
            }
        }
    }

    public List<User> findAllTeachers() throws SQLException {
        List<User> teachers = new ArrayList<>();
        String sql = """
                SELECT id, username, email, full_name, role, student_grade
                FROM users
                WHERE role = 'teacher'
                ORDER BY full_name, username
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet result = statement.executeQuery()) {
            while (result.next()) {
                teachers.add(new User(
                        result.getLong("id"),
                        result.getString("username"),
                        result.getString("email"),
                        result.getString("full_name"),
                        result.getString("role"),
                        result.getString("student_grade"),
                        null,
                        null
                ));
            }
        }
        return teachers;
    }

    public long create(String username, String passwordHash, String passwordSalt)
            throws SQLException {
        return create(username, null, username, "student", null, passwordHash, passwordSalt);
    }

    public long create(String username, String email, String fullName, String role,
                       String studentGrade, String passwordHash, String passwordSalt)
            throws SQLException {
        String sql = """
                INSERT INTO users
                    (username, email, full_name, role, student_grade, password_hash, password_salt)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, username);
            statement.setString(2, email);
            statement.setString(3, fullName);
            statement.setString(4, role);
            statement.setString(5, studentGrade);
            statement.setString(6, passwordHash);
            statement.setString(7, passwordSalt);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
        }
        throw new SQLException("Could not create the user account.");
    }

    private static String selectColumns() {
        return """
                SELECT id, username, email, full_name, role, student_grade,
                       password_hash, password_salt
                FROM users
                """;
    }

    private static User readUser(ResultSet result) throws SQLException {
        return new User(
                result.getLong("id"),
                result.getString("username"),
                result.getString("email"),
                result.getString("full_name"),
                result.getString("role"),
                result.getString("student_grade"),
                result.getString("password_hash"),
                result.getString("password_salt")
        );
    }
}
