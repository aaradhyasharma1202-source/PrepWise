package prepwise.model;

import java.time.LocalDateTime;

/**
 * Represents a planned or completed study session.
 */
public class StudySession {
    private long id;
    private long userId;
    private long subjectId;
    private String subjectCode;
    private String subjectName;
    private String topicName;
    private LocalDateTime startAt;
    private int durationMinutes;
    private String priority;
    private String notes;
    private boolean completed;

    public StudySession(long id, long userId, long subjectId, String subjectCode,
                        String subjectName, String topicName, LocalDateTime startAt,
                        int durationMinutes, String priority, String notes,
                        boolean completed) {
        this.id = id;
        this.userId = userId;
        this.subjectId = subjectId;
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.topicName = topicName;
        this.startAt = startAt;
        this.durationMinutes = durationMinutes;
        this.priority = priority;
        this.notes = notes;
        this.completed = completed;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public long getUserId() {
        return userId;
    }

    public void setUserId(long userId) {
        this.userId = userId;
    }

    public long getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(long subjectId) {
        this.subjectId = subjectId;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public String getTopicName() {
        return topicName;
    }

    public void setTopicName(String topicName) {
        this.topicName = topicName;
    }

    public LocalDateTime getStartAt() {
        return startAt;
    }

    public void setStartAt(LocalDateTime startAt) {
        this.startAt = startAt;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }
}
