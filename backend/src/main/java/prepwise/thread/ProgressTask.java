package prepwise.thread;

import prepwise.dao.SessionDAO;
import prepwise.dao.SubjectDAO;
import prepwise.dao.TopicDAO;
import prepwise.model.Subject;
import prepwise.model.SubjectProgress;

import java.sql.SQLException;
import java.util.concurrent.Callable;

/**
 * Calculates topic and study-session totals for one subject.
 */
public class ProgressTask implements Callable<SubjectProgress> {
    private final long userId;
    private final Subject subject;
    private final TopicDAO topicDAO;
    private final SessionDAO sessionDAO;

    public ProgressTask(long userId, Subject subject, TopicDAO topicDAO,
                        SessionDAO sessionDAO) {
        this.userId = userId;
        this.subject = subject;
        this.topicDAO = topicDAO;
        this.sessionDAO = sessionDAO;
    }

    @Override
    public SubjectProgress call() throws SQLException {
        int[] topicCounts = topicDAO.getCounts(userId, subject.getId());
        int[] sessionCounts = sessionDAO.getCounts(userId, subject.getId());
        return new SubjectProgress(
                subject.getCode(),
                subject.getName(),
                topicCounts[0],
                topicCounts[1],
                sessionCounts[0],
                sessionCounts[1]
        );
    }
}
