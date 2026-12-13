package prepwise.service;

import prepwise.dao.UserDAO;
import prepwise.model.User;
import prepwise.util.HashUtil;

import java.sql.SQLException;

/**
 * Handles account registration and password checks.
 */
public class AuthService {
    private final UserDAO userDAO;

    public AuthService(UserDAO userDAO) {
        this.userDAO = userDAO;
    }

    public User register(String username, String password) throws SQLException {
        return createUser(username, null, username, "Unspecified", password, "student");
    }

    public User login(String username, String password) throws SQLException {
        return login(username, password, "student");
    }

    public User registerStudent(String username, String email, String fullName,
                                String studentGrade, String password) throws SQLException {
        return createUser(username, email, fullName, studentGrade, password, "student");
    }

    public User createTeacher(String username, String email, String fullName, String password)
            throws SQLException {
        return createUser(username, email, fullName, null, password, "teacher");
    }

    public User login(String identifier, String password, String requiredRole)
            throws SQLException {
        String cleanIdentifier = identifier == null ? "" : identifier.trim();
        User user = userDAO.findByLogin(cleanIdentifier);
        if (user == null || !HashUtil.verifyPassword(
                password, user.getPasswordSalt(), user.getPasswordHash())
                || (requiredRole != null && !requiredRole.equals(user.getRole()))) {
            return null;
        }
        return withoutPassword(user);
    }

    private User createUser(String username, String email, String fullName, String studentGrade,
                            String password, String role) throws SQLException {
        String cleanUsername = username == null ? "" : username.trim();
        String cleanFullName = fullName == null ? "" : fullName.trim();
        String cleanEmail = email == null || email.isBlank()
                ? null : email.trim().toLowerCase(java.util.Locale.ROOT);

        if (cleanUsername.isEmpty() || cleanUsername.length() > 60) {
            throw new IllegalArgumentException("Username must be 1 to 60 characters.");
        }
        if (cleanFullName.isEmpty() || cleanFullName.length() > 120) {
            throw new IllegalArgumentException("Full name must be 1 to 120 characters.");
        }
        if (cleanEmail != null && (cleanEmail.length() > 254
                || !cleanEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"))) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }
        if (!"student".equals(role) && cleanEmail == null) {
            throw new IllegalArgumentException("Email address is required.");
        }
        if ("student".equals(role) && (studentGrade == null || studentGrade.isBlank()
                || studentGrade.trim().length() > 80)) {
            throw new IllegalArgumentException("Student grade or class is required.");
        }
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters.");
        }
        if (userDAO.findByLogin(cleanUsername) != null
                || (cleanEmail != null && userDAO.findByLogin(cleanEmail) != null)) {
            throw new IllegalArgumentException("That username or email is already in use.");
        }

        String salt = HashUtil.generateSalt();
        String hash = HashUtil.hashPassword(password, salt);
        String grade = "student".equals(role) ? studentGrade.trim() : null;
        long userId = userDAO.create(
                cleanUsername, cleanEmail, cleanFullName, role, grade, hash, salt);
        return new User(userId, cleanUsername, cleanEmail, cleanFullName, role, grade, null, null);
    }

    private static User withoutPassword(User user) {
        return new User(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getStudentGrade(),
                null,
                null
        );
    }
}
