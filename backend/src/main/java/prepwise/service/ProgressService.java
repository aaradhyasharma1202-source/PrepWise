package prepwise.service;

import prepwise.dao.SessionDAO;
import prepwise.dao.SubjectDAO;
import prepwise.dao.TopicDAO;
import prepwise.model.Subject;
import prepwise.model.SubjectProgress;
import prepwise.thread.ProgressTask;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/**
 * Runs each subject's progress calculation in a small worker pool.
 */
public class ProgressService {
    private final SubjectDAO subjectDAO;
    private final TopicDAO topicDAO;
    private final SessionDAO sessionDAO;

    public ProgressService(SubjectDAO subjectDAO, TopicDAO topicDAO,
                           SessionDAO sessionDAO) {
        this.subjectDAO = subjectDAO;
        this.topicDAO = topicDAO;
        this.sessionDAO = sessionDAO;
    }

    public List<SubjectProgress> calculate(long userId) throws SQLException {
        List<Subject> subjects = subjectDAO.findAll(userId);
        if (subjects.isEmpty()) {
            return List.of();
        }

        int workerCount = Math.min(subjects.size(), 4);
        ExecutorService pool = Executors.newFixedThreadPool(workerCount);
        try {
            List<Future<SubjectProgress>> futures = submitTasks(pool, subjects, userId);
            return collectResults(futures);
        } finally {
            pool.shutdownNow();
        }
    }

    private List<Future<SubjectProgress>> submitTasks(
            ExecutorService pool, List<Subject> subjects, long userId) {
        List<Future<SubjectProgress>> futures = new ArrayList<>();
        for (Subject subject : subjects) {
            futures.add(pool.submit(
                    new ProgressTask(userId, subject, topicDAO, sessionDAO)));
        }
        return futures;
    }

    private List<SubjectProgress> collectResults(
            List<Future<SubjectProgress>> futures) throws SQLException {
        List<SubjectProgress> results = new ArrayList<>();
        for (Future<SubjectProgress> future : futures) {
            try {
                results.add(future.get());
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new SQLException("Progress calculation was interrupted.", exception);
            } catch (ExecutionException exception) {
                throw databaseCause(exception);
            }
        }
        return results;
    }

    private SQLException databaseCause(ExecutionException exception) {
        Throwable cause = exception.getCause();
        if (cause instanceof SQLException sqlException) {
            return sqlException;
        }
        return new SQLException("Could not calculate subject progress.", cause);
    }
}
