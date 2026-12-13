package prepwise.thread;

import prepwise.dao.SessionDAO;
import prepwise.model.StudySession;

import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Checks the signed-in student's upcoming sessions every 30 seconds.
 */
public class ReminderThread extends Thread {
    private static final DateTimeFormatter DISPLAY_FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final long userId;
    private final SessionDAO sessionDAO;

    public ReminderThread(long userId, SessionDAO sessionDAO) {
        super("prepwise-reminders");
        this.userId = userId;
        this.sessionDAO = sessionDAO;
        setDaemon(true);
    }

    @Override
    public void run() {
        // This set belongs only to this thread, so it does not need synchronization.
        Set<String> remindedSessions = new HashSet<>();
        while (!isInterrupted()) {
            checkUpcomingSessions(remindedSessions);
            if (!waitForNextCheck()) {
                break;
            }
        }
    }

    private void checkUpcomingSessions(Set<String> remindedSessions) {
        LocalDateTime now = LocalDateTime.now();
        try {
            List<StudySession> sessions = sessionDAO.findStartingSoon(
                    userId, now, now.plusMinutes(15));
            Set<String> currentWindow = new HashSet<>();
            for (StudySession session : sessions) {
                String key = session.getId() + ":" + session.getStartAt();
                currentWindow.add(key);
                printReminderOnce(session, key, remindedSessions);
            }
            remindedSessions.retainAll(currentWindow);
        } catch (SQLException exception) {
            System.err.println("Reminder check failed: " + exception.getMessage());
        }
    }

    private void printReminderOnce(StudySession session, String key,
                                   Set<String> remindedSessions) {
        if (remindedSessions.add(key)) {
            System.out.printf(
                    "%nReminder: %s (%s) starts at %s.%n",
                    session.getTopicName(),
                    session.getSubjectCode(),
                    session.getStartAt().format(DISPLAY_FORMAT)
            );
        }
    }

    private boolean waitForNextCheck() {
        try {
            Thread.sleep(30_000);
            return true;
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            return false;
        }
    }
}
