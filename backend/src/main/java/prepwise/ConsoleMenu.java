package prepwise;

import prepwise.dao.SessionDAO;
import prepwise.dao.SubjectDAO;
import prepwise.dao.TopicDAO;
import prepwise.model.StudySession;
import prepwise.model.Subject;
import prepwise.model.SubjectProgress;
import prepwise.model.Topic;
import prepwise.model.User;
import prepwise.service.AuthService;
import prepwise.service.ProgressService;
import prepwise.thread.AutoSaveLogger;
import prepwise.thread.ReminderThread;
import prepwise.util.InputHelper;

import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

/**
 * Shows the numbered menus and calls the application services.
 */
public class ConsoleMenu {
    private static final DateTimeFormatter SESSION_FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final InputHelper input;
    private final AuthService authService;
    private final SubjectDAO subjectDAO;
    private final TopicDAO topicDAO;
    private final SessionDAO sessionDAO;
    private final ProgressService progressService;
    private final AutoSaveLogger logger;
    private User currentUser;
    private ReminderThread reminderThread;
    private boolean running = true;

    public ConsoleMenu(InputHelper input, AuthService authService,
                      SubjectDAO subjectDAO, TopicDAO topicDAO,
                      SessionDAO sessionDAO, ProgressService progressService,
                      AutoSaveLogger logger) {
        this.input = input;
        this.authService = authService;
        this.subjectDAO = subjectDAO;
        this.topicDAO = topicDAO;
        this.sessionDAO = sessionDAO;
        this.progressService = progressService;
        this.logger = logger;
    }

    public void run() {
        try {
            runMenuLoop();
        } finally {
            stopReminder();
            logger.stopAndWait();
        }
    }

    private void runMenuLoop() {
        while (running) {
            try {
                if (currentUser == null) {
                    showGuestMenu();
                } else {
                    showStudentMenu();
                }
            } catch (SQLException exception) {
                System.out.println("Database action failed: " + exception.getMessage());
            }
        }
    }

    private void showGuestMenu() throws SQLException {
        System.out.println("\n=== PrepWise ===");
        System.out.println("1. Register");
        System.out.println("2. Login");
        System.out.println("3. Exit");
        int choice = readChoice("Choose an option: ", 1, 3);
        logger.logAction("Guest menu option " + choice);
        switch (choice) {
            case 1 -> register();
            case 2 -> login();
            case 3 -> running = false;
            default -> System.out.println("Choose a listed option.");
        }
    }

    private void showStudentMenu() throws SQLException {
        System.out.println("\n=== PrepWise - " + currentUser.getUsername() + " ===");
        printStudentMenuOptions();
        int choice = readChoice("Choose an option: ", 1, 12);
        logger.logAction("Student menu option " + choice);
        handleStudentChoice(choice);
    }

    private void printStudentMenuOptions() {
        System.out.println("1. Add subject       2. List subjects");
        System.out.println("3. View subject      4. Add topic");
        System.out.println("5. Update topic      6. Add study session");
        System.out.println("7. List sessions     8. Mark session complete");
        System.out.println("9. Delete session   10. Progress summary");
        System.out.println("11. Logout          12. Exit");
    }

    private void handleStudentChoice(int choice) throws SQLException {
        switch (choice) {
            case 1 -> addSubject();
            case 2 -> listSubjects();
            case 3 -> viewSubject();
            case 4 -> addTopic();
            case 5 -> updateTopicStatus();
            case 6 -> addSession();
            case 7 -> listSessions();
            case 8 -> completeSession();
            case 9 -> deleteSession();
            case 10 -> showProgress();
            case 11 -> logout();
            case 12 -> running = false;
            default -> System.out.println("Choose a listed option.");
        }
    }

    private int readChoice(String prompt, int minimum, int maximum) {
        while (true) {
            int choice = input.promptInt(prompt);
            if (choice >= minimum && choice <= maximum) {
                return choice;
            }
            System.out.printf("Enter a number from %d to %d.%n", minimum, maximum);
        }
    }

    private void register() throws SQLException {
        String username = input.promptNonEmptyMax("Choose a username: ", 60);
        String password = input.promptNonEmpty("Choose a password (8+ characters): ");
        try {
            currentUser = authService.register(username, password);
            logger.logAction("Registered account " + currentUser.getUsername());
            startReminder();
            System.out.println("Account created. Welcome, " + currentUser.getUsername() + "!");
        } catch (IllegalArgumentException exception) {
            System.out.println(exception.getMessage());
        }
    }

    private void login() throws SQLException {
        String username = input.promptNonEmptyMax("Username: ", 60);
        String password = input.promptNonEmpty("Password: ");
        currentUser = authService.login(username, password);
        if (currentUser == null) {
            System.out.println("Username or password is incorrect.");
            return;
        }
        logger.logAction("Logged in as " + currentUser.getUsername());
        startReminder();
        System.out.println("Welcome back, " + currentUser.getUsername() + "!");
    }

    private void logout() {
        logger.logAction("Logged out");
        stopReminder();
        currentUser = null;
        System.out.println("You have logged out.");
    }

    private void startReminder() {
        reminderThread = new ReminderThread(currentUser.getId(), sessionDAO);
        reminderThread.start();
    }

    private void stopReminder() {
        if (reminderThread == null) {
            return;
        }
        reminderThread.interrupt();
        try {
            reminderThread.join();
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
        }
        reminderThread = null;
    }

    private void addSubject() throws SQLException {
        String code = input.promptNonEmptyMax("Subject code: ", 20)
                .toUpperCase(Locale.ROOT);
        String name = input.promptNonEmptyMax("Subject name: ", 120);
        LocalDate examDate = input.promptDate("Exam date (yyyy-MM-dd): ");
        String difficulty = input.promptOption(
                "Difficulty (EASY/MEDIUM/HARD): ", "EASY", "MEDIUM", "HARD");
        subjectDAO.create(currentUser.getId(), code, name, examDate, difficulty);
        logger.logAction("Added subject " + code);
        System.out.println("Subject added.");
    }

    private void listSubjects() throws SQLException {
        List<Subject> subjects = subjectDAO.findAll(currentUser.getId());
        if (subjects.isEmpty()) {
            System.out.println("You have no subjects yet.");
            return;
        }
        for (Subject subject : subjects) {
            printSubject(subject);
        }
    }

    private void viewSubject() throws SQLException {
        Subject subject = promptSubject();
        if (subject == null) {
            return;
        }
        printSubject(subject);
        List<Topic> topics = topicDAO.findBySubject(currentUser.getId(), subject.getId());
        if (topics.isEmpty()) {
            System.out.println("No topics have been added.");
            return;
        }
        for (Topic topic : topics) {
            printTopic(topic);
        }
    }

    private Subject promptSubject() throws SQLException {
        String code = input.promptNonEmptyMax("Subject code: ", 20)
                .toUpperCase(Locale.ROOT);
        Subject subject = subjectDAO.findByCode(currentUser.getId(), code);
        if (subject == null) {
            System.out.println("Subject not found.");
        }
        return subject;
    }

    private void addTopic() throws SQLException {
        Subject subject = promptSubject();
        if (subject == null) {
            return;
        }
        String name = input.promptNonEmptyMax("Topic name: ", 120);
        topicDAO.create(currentUser.getId(), subject.getId(), name);
        logger.logAction("Added topic to " + subject.getCode());
        System.out.println("Topic added.");
    }

    private void updateTopicStatus() throws SQLException {
        Subject subject = promptSubject();
        if (subject == null) {
            return;
        }
        List<Topic> topics = topicDAO.findBySubject(currentUser.getId(), subject.getId());
        if (topics.isEmpty()) {
            System.out.println("This subject has no topics.");
            return;
        }
        topics.forEach(this::printTopic);
        long topicId = input.promptPositiveLong("Topic ID: ");
        String status = input.promptOption(
                "Status (NOT_STARTED/IN_PROGRESS/COMPLETED): ",
                "NOT_STARTED", "IN_PROGRESS", "COMPLETED");
        if (topicDAO.updateStatus(currentUser.getId(), topicId, status)) {
            logger.logAction("Updated topic status");
            System.out.println("Topic status updated.");
        } else {
            System.out.println("Topic not found for this account.");
        }
    }

    private void addSession() throws SQLException {
        Subject subject = promptSubject();
        if (subject == null) {
            return;
        }
        String topic = input.promptNonEmptyMax("Topic: ", 120);
        LocalDateTime startAt = input.promptDateTime("Start (yyyy-MM-dd HH:mm): ");
        int duration = input.promptPositiveInt("Duration in minutes: ");
        String priority = input.promptOption("Priority (LOW/NORMAL/HIGH): ",
                "LOW", "NORMAL", "HIGH");
        String notes = input.promptNonEmptyMax("Notes: ", 500);
        StudySession session = new StudySession(
                0, currentUser.getId(), subject.getId(), subject.getCode(),
                subject.getName(), topic, startAt, duration, priority, notes, false);
        sessionDAO.create(session);
        logger.logAction("Added study session for " + subject.getCode());
        System.out.println("Study session added.");
    }

    private void listSessions() throws SQLException {
        List<StudySession> sessions = sessionDAO.findAll(currentUser.getId());
        if (sessions.isEmpty()) {
            System.out.println("You have no study sessions.");
            return;
        }
        for (StudySession session : sessions) {
            printSession(session);
        }
    }

    private void completeSession() throws SQLException {
        long sessionId = input.promptPositiveLong("Session ID: ");
        if (sessionDAO.markComplete(currentUser.getId(), sessionId)) {
            logger.logAction("Completed study session " + sessionId);
            System.out.println("Session marked complete.");
        } else {
            System.out.println("Session not found for this account.");
        }
    }

    private void deleteSession() throws SQLException {
        long sessionId = input.promptPositiveLong("Session ID: ");
        if (!input.confirm("Delete session " + sessionId + "?")) {
            System.out.println("Delete cancelled.");
            return;
        }
        if (sessionDAO.delete(currentUser.getId(), sessionId)) {
            logger.logAction("Deleted study session " + sessionId);
            System.out.println("Session deleted.");
        } else {
            System.out.println("Session not found for this account.");
        }
    }

    private void showProgress() throws SQLException {
        List<SubjectProgress> progress = progressService.calculate(currentUser.getId());
        if (progress.isEmpty()) {
            System.out.println("Add a subject to see your progress.");
            return;
        }
        progress.forEach(this::printProgress);
        logger.logAction("Viewed progress summary");
    }

    private void printSubject(Subject subject) {
        System.out.printf("%s | %s | Exam: %s | Difficulty: %s%n",
                subject.getCode(), subject.getName(),
                subject.getExamDate(), subject.getDifficulty());
    }

    private void printTopic(Topic topic) {
        System.out.printf("  Topic #%d: %s [%s]%n",
                topic.getId(), topic.getName(), topic.getStatus());
    }

    private void printSession(StudySession session) {
        String state = session.isCompleted() ? "DONE" : "PENDING";
        System.out.printf("#%d | %s | %s | %s | %d min | %s | %s%n",
                session.getId(), session.getSubjectCode(), session.getTopicName(),
                session.getStartAt().format(SESSION_FORMAT),
                session.getDurationMinutes(), session.getPriority(), state);
    }

    private void printProgress(SubjectProgress progress) {
        System.out.printf("%s - %s: %d%% topics completed (%d/%d), "
                        + "sessions: %d done, %d pending%n",
                progress.getSubjectCode(), progress.getSubjectName(),
                progress.getTopicCompletionPercent(),
                progress.getCompletedTopics(), progress.getTotalTopics(),
                progress.getCompletedSessions(), progress.getPendingSessions());
    }
}
