package prepwise.model;

/**
 * Stores the progress totals calculated for one subject.
 */
public class SubjectProgress {
    private final String subjectCode;
    private final String subjectName;
    private final int completedTopics;
    private final int totalTopics;
    private final int completedSessions;
    private final int pendingSessions;

    public SubjectProgress(String subjectCode, String subjectName, int completedTopics,
                           int totalTopics, int completedSessions, int pendingSessions) {
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.completedTopics = completedTopics;
        this.totalTopics = totalTopics;
        this.completedSessions = completedSessions;
        this.pendingSessions = pendingSessions;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public int getCompletedTopics() {
        return completedTopics;
    }

    public int getTotalTopics() {
        return totalTopics;
    }

    public int getCompletedSessions() {
        return completedSessions;
    }

    public int getPendingSessions() {
        return pendingSessions;
    }

    public int getTopicCompletionPercent() {
        if (totalTopics == 0) {
            return 0;
        }
        return (int) Math.round(completedTopics * 100.0 / totalTopics);
    }
}
