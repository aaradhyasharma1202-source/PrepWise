package prepwise.model;

/**
 * Represents a topic belonging to one student's subject.
 */
public class Topic {
    private long id;
    private long userId;
    private long subjectId;
    private String name;
    private String status;

    public Topic(long id, long userId, long subjectId, String name, String status) {
        this.id = id;
        this.userId = userId;
        this.subjectId = subjectId;
        this.name = name;
        this.status = status;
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
