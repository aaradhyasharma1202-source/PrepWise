package prepwise.thread;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.LocalDateTime;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;

/**
 * Writes user activity to activity.log on a background thread.
 */
public class AutoSaveLogger extends Thread {
    private static final String STOP_MESSAGE = "__PREPWISE_LOGGER_STOP__";
    private final BlockingQueue<String> messages = new LinkedBlockingQueue<>();

    public AutoSaveLogger() {
        super("prepwise-activity-logger");
        setDaemon(true);
        start();
    }

    public void logAction(String action) {
        // The thread-safe queue lets the menu add messages without waiting for disk I/O.
        messages.offer(LocalDateTime.now() + " | " + action);
    }

    public void stopAndWait() {
        messages.offer(STOP_MESSAGE);
        try {
            join();
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
        }
    }

    @Override
    public void run() {
        try (BufferedWriter writer = Files.newBufferedWriter(
                Path.of("activity.log"),
                StandardOpenOption.CREATE,
                StandardOpenOption.APPEND)) {
            writeQueuedMessages(writer);
        } catch (IOException exception) {
            System.err.println("Could not write activity.log: " + exception.getMessage());
        }
    }

    private void writeQueuedMessages(BufferedWriter writer) throws IOException {
        while (true) {
            String message;
            try {
                message = messages.take();
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                return;
            }
            if (STOP_MESSAGE.equals(message)) {
                return;
            }
            writer.write(message);
            writer.newLine();
            writer.flush();
        }
    }
}
