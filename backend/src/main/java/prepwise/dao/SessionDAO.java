package prepwise.dao;

import prepwise.db.DBConnection;
import prepwise.model.StudySession;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Performs user-scoped study session operations.
 */
public class SessionDAO {
    public List<StudySession> findAll(long userId) throws SQLException {
        String sql = """
                SELECT ss.id, ss.user_id, ss.subject_id, s.code, s.name,
                       ss.topic_name, ss.start_at, ss.duration_minutes,
                       ss.priority, ss.notes, ss.completed
                FROM study_sessions ss
                JOIN subjects s ON s.id = ss.subject_id AND s.user_id = ss.user_id
                WHERE ss.user_id = ?
                ORDER BY ss.start_at
                """;
        List<StudySession> sessions = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    sessions.add(readSession(result));
                }
            }
        }
        return sessions;
    }

    public long create(StudySession session) throws SQLException {
        String sql = """
                INSERT INTO study_sessions
                    (user_id, subject_id, topic_name, start_at, duration_minutes,
                     priority, notes, completed)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setLong(1, session.getUserId());
            statement.setLong(2, session.getSubjectId());
            statement.setString(3, session.getTopicName());
            statement.setTimestamp(4, Timestamp.valueOf(session.getStartAt()));
            statement.setInt(5, session.getDurationMinutes());
            statement.setString(6, session.getPriority());
            statement.setString(7, session.getNotes());
            statement.setBoolean(8, session.isCompleted());
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
        }
        throw new SQLException("Could not add the study session.");
    }

    public boolean markComplete(long userId, long sessionId) throws SQLException {
        return setCompleted(userId, sessionId, true);
    }

    public boolean setCompleted(long userId, long sessionId, boolean completed)
            throws SQLException {
        String sql = "UPDATE study_sessions SET completed = ? WHERE user_id = ? AND id = ?";
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setBoolean(1, completed);
            statement.setLong(2, userId);
            statement.setLong(3, sessionId);
            return statement.executeUpdate() == 1;
        }
    }

    public boolean delete(long userId, long sessionId) throws SQLException {
        String sql = """
                DELETE FROM study_sessions
                WHERE user_id = ? AND id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setLong(2, sessionId);
            return statement.executeUpdate() == 1;
        }
    }

    public List<StudySession> findStartingSoon(long userId, LocalDateTime from,
                                               LocalDateTime until) throws SQLException {
        String sql = """
                SELECT ss.id, ss.user_id, ss.subject_id, s.code, s.name,
                       ss.topic_name, ss.start_at, ss.duration_minutes,
                       ss.priority, ss.notes, ss.completed
                FROM study_sessions ss
                JOIN subjects s ON s.id = ss.subject_id AND s.user_id = ss.user_id
                WHERE ss.user_id = ? AND ss.completed = FALSE
                  AND ss.start_at >= ? AND ss.start_at <= ?
                ORDER BY ss.start_at
                """;
        List<StudySession> sessions = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setQueryTimeout(15);
            statement.setLong(1, userId);
            statement.setTimestamp(2, Timestamp.valueOf(from));
            statement.setTimestamp(3, Timestamp.valueOf(until));
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    sessions.add(readSession(result));
                }
            }
        }
        return sessions;
    }

    public int[] getCounts(long userId, long subjectId) throws SQLException {
        String sql = """
                SELECT COALESCE(SUM(completed = TRUE), 0) AS done_count,
                       COALESCE(SUM(completed = FALSE), 0) AS pending_count
                FROM study_sessions
                WHERE user_id = ? AND subject_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setLong(2, subjectId);
            try (ResultSet result = statement.executeQuery()) {
                result.next();
                return new int[] {
                        result.getInt("done_count"),
                        result.getInt("pending_count")
                };
            }
        }
    }

    private StudySession readSession(ResultSet result) throws SQLException {
        return new StudySession(
                result.getLong("id"),
                result.getLong("user_id"),
                result.getLong("subject_id"),
                result.getString("code"),
                result.getString("name"),
                result.getString("topic_name"),
                result.getTimestamp("start_at").toLocalDateTime(),
                result.getInt("duration_minutes"),
                result.getString("priority"),
                result.getString("notes"),
                result.getBoolean("completed")
        );
    }
}
