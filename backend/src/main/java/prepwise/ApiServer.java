package prepwise;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;
import com.google.gson.JsonParser;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import prepwise.dao.AdminDAO;
import prepwise.dao.SessionDAO;
import prepwise.dao.SubjectDAO;
import prepwise.dao.TopicDAO;
import prepwise.dao.TeacherDAO;
import prepwise.dao.UserDAO;
import prepwise.model.StudySession;
import prepwise.model.Subject;
import prepwise.model.Topic;
import prepwise.model.User;
import prepwise.service.AuthService;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * HTTP API used by the PrepWise web frontend.
 */
public final class ApiServer {
    private static final int MAX_REQUEST_BYTES = 1_048_576;
    private static final Gson GSON = new Gson();

    private final UserDAO userDAO = new UserDAO();
    private final AdminDAO adminDAO = new AdminDAO();
    private final AuthService authService = new AuthService(userDAO);
    private final SubjectDAO subjectDAO = new SubjectDAO();
    private final TopicDAO topicDAO = new TopicDAO();
    private final TeacherDAO teacherDAO = new TeacherDAO();
    private final SessionDAO sessionDAO = new SessionDAO();
    private final Map<String, Long> activeTokens = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();
    private final int port;
    private HttpServer server;
    private ExecutorService executor;

    public ApiServer(int port) {
        this.port = port;
    }

    public void start() throws IOException {
        server = HttpServer.create(new InetSocketAddress(
                InetAddress.getByName("127.0.0.1"), port), 0);
        server.createContext("/api", this::handleRequest);
        executor = Executors.newFixedThreadPool(
                Math.max(4, Runtime.getRuntime().availableProcessors()));
        server.setExecutor(executor);
        server.start();
        System.out.println("PrepWise Java API listening on http://localhost:" + getPort());
    }

    public void stop() {
        if (server != null) {
            server.stop(1);
        }
        if (executor != null) {
            executor.shutdownNow();
        }
    }

    public int getPort() {
        if (server == null) {
            throw new IllegalStateException("The API server has not been started.");
        }
        return server.getAddress().getPort();
    }

    private void handleRequest(HttpExchange exchange) throws IOException {
        addCorsHeaders(exchange);
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        try {
            route(exchange);
        } catch (ApiException exception) {
            sendError(exchange, exception.status, exception.getMessage());
        } catch (IllegalArgumentException | JsonParseException exception) {
            sendError(exchange, 400, exception.getMessage());
        } catch (SQLException exception) {
            System.err.println("Database request failed: " + exception.getMessage());
            sendError(exchange, 500, "The database request could not be completed.");
        } catch (IOException exception) {
            throw exception;
        } catch (Exception exception) {
            System.err.println("API request failed: " + exception.getMessage());
            sendError(exchange, 500, "The request could not be completed.");
        } finally {
            exchange.close();
        }
    }

    private void route(HttpExchange exchange) throws IOException, SQLException {
        String method = exchange.getRequestMethod().toUpperCase();
        String path = exchange.getRequestURI().getPath();
        String[] parts = path.split("/");
        if ("POST".equals(method) && "/api/auth/register".equals(path)) {
            authenticate(exchange, "student", true);
            return;
        }
        if ("POST".equals(method) && "/api/auth/login".equals(path)) {
            authenticate(exchange, "student", false);
            return;
        }
        if ("POST".equals(method) && "/api/auth/teacher/login".equals(path)) {
            authenticate(exchange, "teacher", false);
            return;
        }
        if ("POST".equals(method) && "/api/auth/admin/login".equals(path)) {
            authenticate(exchange, "admin", false);
            return;
        }
        if ("GET".equals(method) && "/api/auth/me".equals(path)) {
            long userId = requireUserId(exchange);
            User user = userDAO.findById(userId);
            if (user == null) {
                throw new ApiException(401, "Please sign in to continue.");
            }
            sendJson(exchange, 200, Map.of("user", userData(user)));
            return;
        }
        if ("GET".equals(method) && "/api/admin/teachers".equals(path)) {
            requireRole(exchange, "admin");
            sendJson(exchange, 200, userDAO.findAllTeachers().stream()
                    .map(this::userData).toList());
            return;
        }
        if ("GET".equals(method) && "/api/admin/overview".equals(path)) {
            requireRole(exchange, "admin");
            sendJson(exchange, 200, adminDAO.getOverview());
            return;
        }
        if ("GET".equals(method) && "/api/admin/students".equals(path)) {
            requireRole(exchange, "admin");
            sendJson(exchange, 200, adminDAO.findStudents());
            return;
        }
        if ("GET".equals(method) && "/api/admin/academic".equals(path)) {
            requireRole(exchange, "admin");
            sendJson(exchange, 200, adminDAO.getAcademicData());
            return;
        }
        if ("POST".equals(method) && "/api/admin/teachers".equals(path)) {
            requireRole(exchange, "admin");
            JsonObject body = readBody(exchange);
            User teacher = authService.createTeacher(
                    requiredString(body, "username"),
                    requiredString(body, "email"),
                    requiredString(body, "fullName"),
                    requiredString(body, "password"));
            sendJson(exchange, 201, Map.of("teacher", userData(teacher)));
            return;
        }
        if ("POST".equals(method) && "/api/auth/logout".equals(path)) {
            String token = bearerToken(exchange);
            if (token != null) {
                activeTokens.remove(token);
            }
            sendJson(exchange, 200, Map.of("success", true));
            return;
        }

        if ("GET".equals(method) && "/api/teacher/classes".equals(path)) {
            long teacherId = requireRole(exchange, "teacher").getId();
            sendJson(exchange, 200, teacherDAO.findClassesForTeacher(teacherId));
            return;
        }
        if ("POST".equals(method) && "/api/teacher/classes".equals(path)) {
            long teacherId = requireRole(exchange, "teacher").getId();
            String name = requiredString(readBody(exchange), "name").trim();
            if (name.length() > 120) {
                throw new IllegalArgumentException("Class name must be at most 120 characters.");
            }
            String joinCode = createJoinCode();
            long classId = teacherDAO.createClass(teacherId, name, joinCode);
            sendJson(exchange, 201, Map.of(
                    "id", classId,
                    "name", name,
                    "joinCode", joinCode,
                    "studentCount", 0
            ));
            return;
        }
        if ("POST".equals(method) && "/api/student/classes/join".equals(path)) {
            long studentId = requireRole(exchange, "student").getId();
            String joinCode = requiredString(readBody(exchange), "joinCode")
                    .trim().toUpperCase(Locale.ROOT);
            Map<String, Object> classroom = teacherDAO.joinClass(studentId, joinCode);
            if (classroom == null) {
                throw new ApiException(404, "Class code was not found.");
            }
            sendJson(exchange, 200, classroom);
            return;
        }
        if ("GET".equals(method) && "/api/student/classes".equals(path)) {
            long studentId = requireRole(exchange, "student").getId();
            sendJson(exchange, 200, teacherDAO.findClassesForStudent(studentId));
            return;
        }
        if ("GET".equals(method) && "/api/student/assignments".equals(path)) {
            long studentId = requireRole(exchange, "student").getId();
            sendJson(exchange, 200, teacherDAO.findAssignmentsForStudent(studentId));
            return;
        }
        if (parts.length == 6 && "api".equals(parts[1])
                && "student".equals(parts[2]) && "assignments".equals(parts[3])
                && "complete".equals(parts[5]) && "PATCH".equals(method)) {
            long studentId = requireRole(exchange, "student").getId();
            if (!teacherDAO.completeAssignment(studentId, parseId(parts[4]))) {
                throw new ApiException(404, "Assignment not found for one of your classes.");
            }
            sendJson(exchange, 200, Map.of("success", true));
            return;
        }
        if (parts.length == 6 && "api".equals(parts[1])
                && "teacher".equals(parts[2]) && "classes".equals(parts[3])
                && "students".equals(parts[5]) && "GET".equals(method)) {
            long teacherId = requireRole(exchange, "teacher").getId();
            long classId = parseId(parts[4]);
            if (!teacherDAO.ownsClass(teacherId, classId)) {
                throw new ApiException(404, "Class not found.");
            }
            sendJson(exchange, 200, teacherDAO.findStudentsForClass(teacherId, classId));
            return;
        }
        if (parts.length == 6 && "api".equals(parts[1])
                && "teacher".equals(parts[2]) && "classes".equals(parts[3])
                && "assignments".equals(parts[5])) {
            long teacherId = requireRole(exchange, "teacher").getId();
            long classId = parseId(parts[4]);
            if ("GET".equals(method)) {
                if (!teacherDAO.ownsClass(teacherId, classId)) {
                    throw new ApiException(404, "Class not found.");
                }
                sendJson(exchange, 200,
                        teacherDAO.findAssignmentsForTeacherClass(teacherId, classId));
                return;
            }
            if ("POST".equals(method)) {
                JsonObject body = readBody(exchange);
                String title = requiredString(body, "title").trim();
                String description = optionalString(body, "description", "").trim();
                if (title.length() > 160 || description.length() > 2000) {
                    throw new IllegalArgumentException(
                            "Assignment title must be at most 160 characters and description at most 2000.");
                }
                LocalDate dueDate = body.has("dueDate") && !body.get("dueDate").isJsonNull()
                        && !body.get("dueDate").getAsString().isBlank()
                        ? parseDate(body.get("dueDate").getAsString()) : null;
                long assignmentId = teacherDAO.createAssignment(
                        teacherId, classId, title, description, dueDate);
                if (assignmentId == 0) {
                    throw new ApiException(404, "Class not found.");
                }
                sendJson(exchange, 201, Map.of(
                        "id", assignmentId,
                        "title", title,
                        "description", description,
                        "dueDate", dueDate == null ? "" : dueDate.toString(),
                        "completedCount", 0,
                        "studentCount", teacherDAO.countStudentsForClass(teacherId, classId)
                ));
                return;
            }
        }
        if (parts.length == 7 && "api".equals(parts[1])
                && "teacher".equals(parts[2]) && "classes".equals(parts[3])
                && "assignments".equals(parts[5])) {
            long teacherId = requireRole(exchange, "teacher").getId();
            long classId = parseId(parts[4]);
            long assignmentId = parseId(parts[6]);
            if ("PATCH".equals(method)) {
                JsonObject body = readBody(exchange);
                String title = requiredString(body, "title").trim();
                String description = optionalString(body, "description", "").trim();
                if (title.length() > 160 || description.length() > 2000) {
                    throw new IllegalArgumentException(
                            "Assignment title must be at most 160 characters and description at most 2000.");
                }
                LocalDate dueDate = body.has("dueDate") && !body.get("dueDate").isJsonNull()
                        && !body.get("dueDate").getAsString().isBlank()
                        ? parseDate(body.get("dueDate").getAsString()) : null;
                if (!teacherDAO.updateAssignment(
                        teacherId, classId, assignmentId, title, description, dueDate)) {
                    throw new ApiException(404, "Assignment not found.");
                }
                sendJson(exchange, 200, Map.of("success", true));
                return;
            }
            if ("DELETE".equals(method)) {
                if (!teacherDAO.deleteAssignment(teacherId, classId, assignmentId)) {
                    throw new ApiException(404, "Assignment not found.");
                }
                sendJson(exchange, 200, Map.of("success", true));
                return;
            }
        }

        if ("GET".equals(method) && "/api/subjects".equals(path)) {
            sendJson(exchange, 200, getSubjects(requireRole(exchange, "student").getId()));
            return;
        }
        if ("POST".equals(method) && "/api/subjects".equals(path)) {
            sendJson(exchange, 201, createSubject(
                    requireRole(exchange, "student").getId(), readBody(exchange)));
            return;
        }
        if ("GET".equals(method) && "/api/sessions".equals(path)) {
            sendJson(exchange, 200, getSessions(requireRole(exchange, "student").getId()));
            return;
        }
        if ("POST".equals(method) && "/api/sessions".equals(path)) {
            sendJson(exchange, 201, createSession(
                    requireRole(exchange, "student").getId(), readBody(exchange)));
            return;
        }

        if (parts.length == 5 && "api".equals(parts[1])
                && "subjects".equals(parts[2]) && "topics".equals(parts[4])
                && "POST".equals(method)) {
            sendJson(exchange, 201, createTopic(
                    requireRole(exchange, "student").getId(),
                    parseId(parts[3]), readBody(exchange)));
            return;
        }
        if (parts.length == 4 && "api".equals(parts[1])
                && "topics".equals(parts[2]) && "PATCH".equals(method)) {
            updateTopicStatus(requireRole(exchange, "student").getId(),
                    parseId(parts[3]), readBody(exchange));
            sendJson(exchange, 200, Map.of("success", true));
            return;
        }
        if (parts.length == 4 && "api".equals(parts[1])
                && "topics".equals(parts[2]) && "DELETE".equals(method)) {
            if (!topicDAO.delete(requireRole(exchange, "student").getId(), parseId(parts[3]))) {
                throw new ApiException(404, "Topic not found.");
            }
            sendJson(exchange, 200, Map.of("success", true));
            return;
        }
        if (parts.length == 5 && "api".equals(parts[1])
                && "sessions".equals(parts[2]) && "complete".equals(parts[4])
                && "PATCH".equals(method)) {
            updateSessionCompletion(
                    requireRole(exchange, "student").getId(),
                    parseId(parts[3]), readBody(exchange));
            sendJson(exchange, 200, Map.of("success", true));
            return;
        }
        if (parts.length == 4 && "api".equals(parts[1])
                && "sessions".equals(parts[2]) && "DELETE".equals(method)) {
            if (!sessionDAO.delete(requireRole(exchange, "student").getId(), parseId(parts[3]))) {
                throw new ApiException(404, "Study session not found.");
            }
            sendJson(exchange, 200, Map.of("success", true));
            return;
        }
        sendError(exchange, 404, "API route not found.");
    }

    private void authenticate(HttpExchange exchange, String role, boolean register)
            throws IOException, SQLException {
        JsonObject body = readBody(exchange);
        String username = requiredString(body, "username").trim();
        String password = requiredString(body, "password");
        User user;
        if (register) {
            user = authService.registerStudent(
                    username,
                    requiredString(body, "email"),
                    requiredString(body, "fullName"),
                    requiredString(body, "studentGrade"),
                    password);
        } else {
            user = authService.login(username, password, role);
            if (user == null) {
                throw new ApiException(401, "Username or password is incorrect.");
            }
        }

        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
        activeTokens.put(token, user.getId());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("token", token);
        response.put("user", userData(user));
        sendJson(exchange, register ? 201 : 200, response);
    }

    private Map<String, Object> userData(User user) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", user.getId());
        data.put("username", user.getUsername());
        data.put("email", user.getEmail());
        data.put("name", user.getFullName());
        data.put("fullName", user.getFullName());
        data.put("studentGrade", user.getStudentGrade());
        data.put("role", user.getRole());
        return data;
    }

    private String createJoinCode() {
        String alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        StringBuilder code = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            code.append(alphabet.charAt(secureRandom.nextInt(alphabet.length())));
        }
        return code.toString();
    }

    private User requireRole(HttpExchange exchange, String role) throws SQLException {
        long userId = requireUserId(exchange);
        User user = userDAO.findById(userId);
        if (user == null) {
            throw new ApiException(401, "Please sign in to continue.");
        }
        if (!role.equals(user.getRole())) {
            throw new ApiException(403, "You do not have permission to access this resource.");
        }
        return user;
    }

    private List<Map<String, Object>> getSubjects(long userId) throws SQLException {
        List<Map<String, Object>> subjects = new ArrayList<>();
        for (Subject subject : subjectDAO.findAll(userId)) {
            List<Map<String, Object>> topics = new ArrayList<>();
            for (Topic topic : topicDAO.findBySubject(userId, subject.getId())) {
                topics.add(topicData(topic));
            }
            subjects.add(subjectData(subject, topics));
        }
        return subjects;
    }

    private Map<String, Object> createSubject(long userId, JsonObject body)
            throws SQLException {
        String code = requiredString(body, "code").trim().toUpperCase(Locale.ROOT);
        String name = requiredString(body, "name").trim();
        if (code.length() > 20 || name.length() > 120) {
            throw new IllegalArgumentException("Subject code must be at most 20 characters and name at most 120.");
        }
        LocalDate examDate = body.has("examDate") && !body.get("examDate").isJsonNull()
                ? parseDate(body.get("examDate").getAsString())
                : LocalDate.now().plusDays(14);
        String difficulty = optionalString(body, "difficulty", "MEDIUM")
                .toUpperCase(Locale.ROOT)
                .replace('-', '_');
        if (!List.of("EASY", "MEDIUM", "HARD").contains(difficulty)) {
            throw new IllegalArgumentException("Difficulty must be Easy, Medium, or Hard.");
        }
        long subjectId = subjectDAO.create(userId, code, name, examDate, difficulty);
        Subject subject = subjectDAO.findById(userId, subjectId);
        return subjectData(subject, List.of());
    }

    private Map<String, Object> createTopic(long userId, long subjectId, JsonObject body)
            throws SQLException {
        Subject subject = subjectDAO.findById(userId, subjectId);
        if (subject == null) {
            throw new ApiException(404, "Subject not found.");
        }
        String name = requiredString(body, "name").trim();
        if (name.isEmpty() || name.length() > 120) {
            throw new IllegalArgumentException("Topic name must be 1 to 120 characters.");
        }
        long topicId = topicDAO.create(userId, subjectId, name);
        return topicData(new Topic(topicId, userId, subjectId, name, "NOT_STARTED"));
    }

    private void updateTopicStatus(long userId, long topicId, JsonObject body)
            throws SQLException {
        String status = requiredString(body, "status")
                .toUpperCase(Locale.ROOT).replace('-', '_').replace(' ', '_');
        if (!List.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED").contains(status)) {
            throw new IllegalArgumentException("Invalid topic status.");
        }
        if (!topicDAO.updateStatus(userId, topicId, status)) {
            throw new ApiException(404, "Topic not found.");
        }
    }

    private List<Map<String, Object>> getSessions(long userId) throws SQLException {
        List<Map<String, Object>> sessions = new ArrayList<>();
        for (StudySession session : sessionDAO.findAll(userId)) {
            sessions.add(sessionData(session));
        }
        return sessions;
    }

    private Map<String, Object> createSession(long userId, JsonObject body)
            throws SQLException {
        String subjectCode = optionalString(body, "subjectCode",
                optionalString(body, "subject", ""));
        Subject subject = subjectDAO.findByCode(userId, subjectCode.toUpperCase(Locale.ROOT));
        if (subject == null) {
            throw new ApiException(404, "Subject not found.");
        }
        String topic = requiredString(body, "topic").trim();
        if (topic.isEmpty() || topic.length() > 120) {
            throw new IllegalArgumentException("Topic name must be 1 to 120 characters.");
        }
        String startAtValue = requiredString(body, "date");
        LocalDateTime startAt = parseDateTime(startAtValue);
        int duration = body.has("duration") ? body.get("duration").getAsInt() : 60;
        if (duration < 1 || duration > 1440) {
            throw new IllegalArgumentException("Duration must be between 1 and 1440 minutes.");
        }
        String priority = optionalString(body, "priority", "NORMAL")
                .toUpperCase(Locale.ROOT);
        if (!List.of("LOW", "NORMAL", "HIGH").contains(priority)) {
            throw new IllegalArgumentException("Priority must be Low, Normal, or High.");
        }
        String notes = optionalString(body, "notes", "");
        if (notes.length() > 500) {
            throw new IllegalArgumentException("Notes cannot exceed 500 characters.");
        }
        StudySession session = new StudySession(
                0, userId, subject.getId(), subject.getCode(), subject.getName(),
                topic, startAt, duration, priority, notes, false);
        long sessionId = sessionDAO.create(session);
        session.setId(sessionId);
        return sessionData(session);
    }

    private void updateSessionCompletion(long userId, long sessionId, JsonObject body)
            throws SQLException {
        if (!body.has("completed") || body.get("completed").isJsonNull()) {
            throw new IllegalArgumentException("Completed status is required.");
        }
        if (!sessionDAO.setCompleted(userId, sessionId, body.get("completed").getAsBoolean())) {
            throw new ApiException(404, "Study session not found.");
        }
    }

    private Map<String, Object> subjectData(Subject subject, List<Map<String, Object>> topics) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", subject.getId());
        data.put("code", subject.getCode());
        data.put("name", subject.getName());
        data.put("examDate", subject.getExamDate().toString());
        data.put("difficulty", subject.getDifficulty());
        data.put("topics", topics);
        return data;
    }

    private Map<String, Object> topicData(Topic topic) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", topic.getId());
        data.put("name", topic.getName());
        data.put("status", topic.getStatus());
        return data;
    }

    private Map<String, Object> sessionData(StudySession session) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", session.getId());
        data.put("subjectId", session.getSubjectCode().toLowerCase());
        data.put("subject", session.getSubjectName());
        data.put("subjectCode", session.getSubjectCode());
        data.put("topic", session.getTopicName());
        data.put("date", session.getStartAt().atZone(ZoneId.systemDefault())
                .toOffsetDateTime().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));
        data.put("duration", session.getDurationMinutes());
        data.put("priority", session.getPriority().substring(0, 1)
                + session.getPriority().substring(1).toLowerCase());
        data.put("notes", session.getNotes());
        data.put("completed", session.isCompleted());
        return data;
    }

    private JsonObject readBody(HttpExchange exchange) throws IOException {
        byte[] body = exchange.getRequestBody().readNBytes(MAX_REQUEST_BYTES + 1);
        if (body.length > MAX_REQUEST_BYTES) {
            throw new ApiException(413, "Request body is too large.");
        }
        if (body.length == 0) {
            throw new IllegalArgumentException("A JSON request body is required.");
        }
        var parsed = JsonParser.parseString(new String(body, StandardCharsets.UTF_8));
        if (!parsed.isJsonObject()) {
            throw new IllegalArgumentException("The request body must be a JSON object.");
        }
        return parsed.getAsJsonObject();
    }

    private String requiredString(JsonObject body, String key) {
        if (!body.has(key) || body.get(key).isJsonNull()
                || !body.get(key).isJsonPrimitive()
                || !body.get(key).getAsJsonPrimitive().isString()) {
            throw new IllegalArgumentException(key + " is required.");
        }
        String value = body.get(key).getAsString();
        if (value.isBlank()) {
            throw new IllegalArgumentException(key + " is required.");
        }
        return value;
    }

    private String optionalString(JsonObject body, String key, String fallback) {
        return body.has(key) && body.get(key).isJsonPrimitive()
                ? body.get(key).getAsString() : fallback;
    }

    private LocalDateTime parseDateTime(String value) {
        try {
            return LocalDateTime.ofInstant(Instant.parse(value), ZoneId.systemDefault());
        } catch (java.time.format.DateTimeParseException exception) {
            try {
                return OffsetDateTime.parse(value).toLocalDateTime();
            } catch (java.time.format.DateTimeParseException invalidDateTime) {
                throw new IllegalArgumentException("Invalid study session date.");
            }
        }
    }

    private LocalDate parseDate(String value) {
        try {
            return LocalDate.parse(value.substring(0, 10));
        } catch (java.time.format.DateTimeParseException | IndexOutOfBoundsException exception) {
            throw new IllegalArgumentException("Invalid exam date.");
        }
    }

    private long parseId(String value) {
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException exception) {
            throw new ApiException(404, "Resource not found.");
        }
    }

    private long requireUserId(HttpExchange exchange) {
        String token = bearerToken(exchange);
        Long userId = token == null ? null : activeTokens.get(token);
        if (userId == null) {
            throw new ApiException(401, "Please sign in to continue.");
        }
        return userId;
    }

    private String bearerToken(HttpExchange exchange) {
        String authorization = exchange.getRequestHeaders().getFirst("Authorization");
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return null;
        }
        return authorization.substring("Bearer ".length()).trim();
    }

    private void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods",
                "GET, POST, PATCH, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers",
                "Authorization, Content-Type");
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
    }

    private void sendError(HttpExchange exchange, int status, String message)
            throws IOException {
        sendJson(exchange, status, Map.of("error", message == null ? "Invalid request." : message));
    }

    private void sendJson(HttpExchange exchange, int status, Object body) throws IOException {
        byte[] response = GSON.toJson(body).getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, response.length);
        exchange.getResponseBody().write(response);
    }

    private static final class ApiException extends RuntimeException {
        private final int status;

        private ApiException(int status, String message) {
            super(message);
            this.status = status;
        }
    }
}
