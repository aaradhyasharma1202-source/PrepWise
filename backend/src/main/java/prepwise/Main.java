package prepwise;

import prepwise.db.DBConnection;

import java.io.IOException;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.concurrent.CountDownLatch;

/**
 * Starts the PrepWise HTTP API after checking the MySQL connection.
 */
public class Main {
    public static void main(String[] args) {
        String configuredPort = System.getenv("PORT");
        int port = args.length > 0
                ? Integer.parseInt(args[0])
                : configuredPort == null || configuredPort.isBlank()
                        ? 8080
                        : Integer.parseInt(configuredPort);
        try {
            try (Connection ignored = DBConnection.getConnection()) {
                // Verify the database is available before accepting API requests.
            }
            ApiServer server = new ApiServer(port);
            server.start();
            Runtime.getRuntime().addShutdownHook(new Thread(server::stop));
            new CountDownLatch(1).await();
        } catch (SQLException exception) {
            System.err.println(
                    "Could not connect to database. Check config.properties and make sure MySQL is running. "
                            + exception.getMessage()
            );
            System.exit(1);
        } catch (IOException exception) {
            System.err.println("Could not start the PrepWise API: " + exception.getMessage());
            System.exit(1);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
        }
    }
}
