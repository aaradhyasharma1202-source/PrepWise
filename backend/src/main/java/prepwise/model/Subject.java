package prepwise.model;

import java.time.LocalDate;

/**
 * Represents one subject owned by a student.
 */
public class Subject {
    private long id;
    private long userId;
    private String code;
    private String name;
    private LocalDate examDate;
    private String difficulty;

    public Subject(long id, long userId, String code, String name,
                   LocalDate examDate, String difficulty) {
        this.id = id;
        this.userId = userId;
        this.code = code;
        this.name = name;
        this.examDate = examDate;
        this.difficulty = difficulty;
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

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public LocalDate getExamDate() {
        return examDate;
    }

    public void setExamDate(LocalDate examDate) {
        this.examDate = examDate;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }
}
