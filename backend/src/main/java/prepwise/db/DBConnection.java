package prepwise.db;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Loads local database settings and opens MySQL connections.
 */
public final class DBConnection {
    private static final Path CONFIG_PATH = Path.of("config.properties");

    private DBConnection() {
    }

    /**
     * Opens a connection using config.properties in the current directory.
     */
    public static Connection getConnection() throws SQLException {
        Properties settings = loadSettings();
        String url = settings.getProperty("db.url");
        String user = settings.getProperty("db.user");
        String password = settings.getProperty("db.password");

        if (isBlank(url) || isBlank(user) || password == null) {
            throw new SQLException(
                    "Database settings are missing. Check config.properties."
            );
        }

        DriverManager.setLoginTimeout(10);
        return DriverManager.getConnection(url, user, password);
    }

    private static Properties loadSettings() throws SQLException {
        Properties settings = new Properties();
        if (!Files.isRegularFile(CONFIG_PATH)) {
            throw new SQLException(
                    "Could not find config.properties. Copy config.properties.example and update it."
            );
        }

        try (InputStream input = Files.newInputStream(CONFIG_PATH)) {
            settings.load(input);
            return settings;
        } catch (IOException exception) {
            throw new SQLException("Could not read config.properties.", exception);
        }
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
