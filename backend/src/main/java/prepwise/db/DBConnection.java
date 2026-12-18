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
 * Loads database settings from environment variables or local config.properties.
 */
public final class DBConnection {
    private static final Path CONFIG_PATH = Path.of("config.properties");

    private DBConnection() {
    }

    /**
     * Opens a connection using all three database environment variables when
     * any are set, otherwise falling back to config.properties.
     */
    public static Connection getConnection() throws SQLException {
        Properties settings = loadSettings();
        String environmentUrl = System.getenv("DB_URL");
        String environmentUser = System.getenv("DB_USER");
        String environmentPassword = System.getenv("DB_PASSWORD");
        boolean useEnvironment = !isBlank(environmentUrl)
                || !isBlank(environmentUser)
                || !isBlank(environmentPassword);

        String url = useEnvironment ? environmentUrl : settings.getProperty("db.url");
        String user = useEnvironment ? environmentUser : settings.getProperty("db.user");
        String password = useEnvironment ? environmentPassword : settings.getProperty("db.password");

        if (isBlank(url) || isBlank(user) || isBlank(password)) {
            throw new SQLException(
                    "Database settings are incomplete. Set DB_URL, DB_USER, and DB_PASSWORD "
                            + "together, or configure config.properties."
            );
        }

        DriverManager.setLoginTimeout(10);
        return DriverManager.getConnection(url, user, password);
    }

    private static Properties loadSettings() throws SQLException {
        Properties settings = new Properties();
        if (!Files.isRegularFile(CONFIG_PATH)) {
            return settings;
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
