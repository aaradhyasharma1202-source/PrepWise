package prepwise.model;

/**
 * Holds the saved account details for one PrepWise user.
 */
public class User {
    private long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private String studentGrade;
    private String passwordHash;
    private String passwordSalt;

    public User(long id, String username, String passwordHash, String passwordSalt) {
        this(id, username, null, username, "student", null, passwordHash, passwordSalt);
    }

    public User(long id, String username, String email, String fullName, String role,
                String studentGrade, String passwordHash, String passwordSalt) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.studentGrade = studentGrade;
        this.passwordHash = passwordHash;
        this.passwordSalt = passwordSalt;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public String getFullName() {
        return fullName;
    }

    public String getRole() {
        return role;
    }

    public String getStudentGrade() {
        return studentGrade;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getPasswordSalt() {
        return passwordSalt;
    }

    public void setPasswordSalt(String passwordSalt) {
        this.passwordSalt = passwordSalt;
    }
}
