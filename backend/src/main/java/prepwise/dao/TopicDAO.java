package prepwise.dao;

import prepwise.db.DBConnection;
import prepwise.model.Topic;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Performs user-scoped topic operations and progress counts.
 */
public class TopicDAO {
    public List<Topic> findBySubject(long userId, long subjectId) throws SQLException {
        String sql = """
                SELECT id, user_id, subject_id, name, status
                FROM topics
                WHERE user_id = ? AND subject_id = ?
                ORDER BY name
                """;
        List<Topic> topics = new ArrayList<>();
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setLong(2, subjectId);
            try (ResultSet result = statement.executeQuery()) {
                while (result.next()) {
                    topics.add(readTopic(result));
                }
            }
        }
        return topics;
    }

    public long create(long userId, long subjectId, String name) throws SQLException {
        String sql = """
                INSERT INTO topics (user_id, subject_id, name)
                VALUES (?, ?, ?)
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setLong(1, userId);
            statement.setLong(2, subjectId);
            statement.setString(3, name);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                }
            }
        }
        throw new SQLException("Could not add the topic.");
    }

    public boolean updateStatus(long userId, long topicId, String status)
            throws SQLException {
        String sql = """
                UPDATE topics SET status = ?
                WHERE user_id = ? AND id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, status);
            statement.setLong(2, userId);
            statement.setLong(3, topicId);
            return statement.executeUpdate() == 1;
        }
    }

    public boolean delete(long userId, long topicId) throws SQLException {
        String sql = "DELETE FROM topics WHERE user_id = ? AND id = ?";
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setLong(2, topicId);
            return statement.executeUpdate() == 1;
        }
    }

    public int[] getCounts(long userId, long subjectId) throws SQLException {
        String sql = """
                SELECT COUNT(*) AS total_count,
                       COALESCE(SUM(status = 'COMPLETED'), 0) AS completed_count
                FROM topics
                WHERE user_id = ? AND subject_id = ?
                """;
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, userId);
            statement.setLong(2, subjectId);
            try (ResultSet result = statement.executeQuery()) {
                result.next();
                return new int[] {
                        result.getInt("completed_count"),
                        result.getInt("total_count")
                };
            }
        }
    }

    private Topic readTopic(ResultSet result) throws SQLException {
        return new Topic(
                result.getLong("id"),
                result.getLong("user_id"),
                result.getLong("subject_id"),
                result.getString("name"),
                result.getString("status")
        );
    }
}
