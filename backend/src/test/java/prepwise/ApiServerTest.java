package prepwise;

import org.junit.jupiter.api.Test;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ApiServerTest {
    @Test
    void handlesPreflightAndUnknownRoutesWithoutDatabaseAccess() throws Exception {
        ApiServer server = new ApiServer(0);
        server.start();
        try {
            HttpClient client = HttpClient.newHttpClient();
            URI baseUri = URI.create("http://127.0.0.1:" + server.getPort());

            HttpResponse<String> preflight = client.send(
                    HttpRequest.newBuilder(baseUri.resolve("/api/subjects"))
                            .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                            .build(),
                    HttpResponse.BodyHandlers.ofString());
            assertEquals(204, preflight.statusCode());
            assertEquals("*", preflight.headers()
                    .firstValue("Access-Control-Allow-Origin").orElse(""));

            HttpResponse<String> unauthenticated = client.send(
                    HttpRequest.newBuilder(baseUri.resolve("/api/subjects")).GET().build(),
                    HttpResponse.BodyHandlers.ofString());
            assertEquals(401, unauthenticated.statusCode());
            assertTrue(unauthenticated.body().contains("Please sign in"));

            HttpResponse<String> missingRoute = client.send(
                    HttpRequest.newBuilder(baseUri.resolve("/api/unknown")).GET().build(),
                    HttpResponse.BodyHandlers.ofString());
            assertEquals(404, missingRoute.statusCode());
            assertTrue(missingRoute.body().contains("API route not found"));
        } finally {
            server.stop();
        }
    }

    @Test
    void protectsRoleSpecificRoutesWithoutDatabaseAccess() throws Exception {
        ApiServer server = new ApiServer(0);
        server.start();
        try {
            HttpClient client = HttpClient.newHttpClient();
            URI baseUri = URI.create("http://127.0.0.1:" + server.getPort());

            for (String path : new String[] {
                    "/api/admin/teachers",
                    "/api/admin/overview",
                    "/api/admin/students",
                    "/api/admin/academic",
                    "/api/teacher/classes",
                    "/api/student/assignments"
            }) {
                HttpResponse<String> response = client.send(
                        HttpRequest.newBuilder(baseUri.resolve(path)).GET().build(),
                        HttpResponse.BodyHandlers.ofString());
                assertEquals(401, response.statusCode(), path);
            }
        } finally {
            server.stop();
        }
    }

    @Test
    void requiresProfileFieldsForStudentRegistration() throws Exception {
        ApiServer server = new ApiServer(0);
        server.start();
        try {
            HttpClient client = HttpClient.newHttpClient();
            URI baseUri = URI.create("http://127.0.0.1:" + server.getPort());
            HttpResponse<String> response = client.send(
                    HttpRequest.newBuilder(baseUri.resolve("/api/auth/register"))
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(
                                    "{\"username\":\"student\",\"password\":\"password123\"}"))
                            .build(),
                    HttpResponse.BodyHandlers.ofString());
            assertEquals(400, response.statusCode());
            assertTrue(response.body().contains("email is required"));
        } finally {
            server.stop();
        }
    }
}
