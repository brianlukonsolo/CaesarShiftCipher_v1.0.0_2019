package com.brianlukonsolo.web;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.AfterClass;
import org.junit.BeforeClass;
import org.junit.Test;

public class WebServerTest {

    private static WebServer server;
    private static final HttpClient CLIENT = HttpClient.newHttpClient();

    @BeforeClass
    public static void startServer() throws IOException {
        server = WebServer.start("127.0.0.1", 0, "test");
    }

    @AfterClass
    public static void stopServer() {
        server.stop();
    }

    private static HttpResponse<String> get(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(uri(path)).GET().build();
        return CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private static HttpResponse<String> post(String path, String... fields) throws Exception {
        StringBuilder form = new StringBuilder();
        for (int i = 0; i < fields.length; i += 2) {
            if (form.length() > 0) {
                form.append('&');
            }
            form.append(fields[i]).append('=').append(URLEncoder.encode(fields[i + 1], StandardCharsets.UTF_8));
        }
        HttpRequest request = HttpRequest.newBuilder(uri(path))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form.toString()))
                .build();
        return CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private static URI uri(String path) {
        return URI.create("http://127.0.0.1:" + server.port() + path);
    }

    /** Reads a string or number field from a flat JSON response. */
    private static String field(String json, String name) {
        Matcher matcher = Pattern.compile("\"" + name + "\":(\"((?:[^\"\\\\]|\\\\.)*)\"|[-0-9.a-z]+)").matcher(json);
        assertTrue("missing " + name + " in " + json, matcher.find());
        return matcher.group(2) != null ? matcher.group(2) : matcher.group(1);
    }

    @Test
    public void itShouldReportThatTheEngineIsRunning() throws Exception {
        HttpResponse<String> response = get("/api/health");

        assertEquals(200, response.statusCode());
        assertEquals("ok", field(response.body(), "status"));
        assertEquals(System.getProperty("java.version"), field(response.body(), "java"));
    }

    @Test
    public void itShouldEncryptAndDecryptMessages() throws Exception {
        HttpResponse<String> encrypted = post("/api/encrypt", "text", "Hello, World!", "shift", "3");
        HttpResponse<String> decrypted = post("/api/decrypt", "text", "Khoor, Zruog!", "shift", "29");

        assertEquals(200, encrypted.statusCode());
        assertEquals("Khoor, Zruog!", field(encrypted.body(), "result"));
        assertEquals("Hello, World!", field(decrypted.body(), "result"));
        assertEquals("3", field(decrypted.body(), "effectiveShift"));
    }

    @Test
    public void itShouldExplainWhatIsWrongWithABadRequest() throws Exception {
        HttpResponse<String> badShift = post("/api/encrypt", "text", "abc", "shift", "three");
        HttpResponse<String> missingText = post("/api/encrypt", "shift", "3");
        HttpResponse<String> wrongMethod = get("/api/encrypt");
        HttpResponse<String> unknown = get("/api/nothing-here");

        assertEquals(400, badShift.statusCode());
        assertEquals("The shift must be a whole number, such as 3 or -5.", field(badShift.body(), "error"));
        assertEquals(400, missingText.statusCode());
        assertEquals(405, wrongMethod.statusCode());
        assertEquals(404, unknown.statusCode());
    }

    @Test
    public void itShouldRefuseMessagesThatAreTooLong() throws Exception {
        HttpResponse<String> response = post("/api/encrypt", "text", "a".repeat(20_001), "shift", "1");

        assertEquals(413, response.statusCode());
    }

    @Test
    public void itShouldBreakACodeWithFrequencyAnalysis() throws Exception {
        String cipherText = "Mxolxv Fdhvdu nhsw klv ohwwhuv vhfuhw eb vkliwlqj hyhub ohwwhu wkuhh sodfhv "
                + "dorqj wkh doskdehw.";
        HttpResponse<String> response = post("/api/analyse", "text", cipherText);

        assertEquals(200, response.statusCode());
        assertEquals("3", field(response.body(), "bestShift"));
        assertEquals("strong", field(response.body(), "confidence"));
        assertTrue(response.body().contains("\"preview\":\"Julius Caesar kept his letters secret"));
    }

    @Test
    public void itShouldPlayAChallengeFromStartToFinish() throws Exception {
        HttpResponse<String> challenge = get("/api/challenge");
        String id = field(challenge.body(), "id");
        String cipherText = field(challenge.body(), "cipherText");

        HttpResponse<String> hint = post("/api/challenge/hint", "id", id, "cipherText", cipherText);
        HttpResponse<String> reveal = post("/api/challenge/reveal", "id", id, "cipherText", cipherText);
        String shift = field(reveal.body(), "shift");
        HttpResponse<String> right = post("/api/challenge/check", "id", id, "cipherText", cipherText, "shift", shift);
        HttpResponse<String> wrong = post("/api/challenge/check", "id", id, "cipherText", cipherText,
                "shift", Integer.toString(Integer.parseInt(shift) + 1));

        assertEquals(200, challenge.statusCode());
        assertEquals("true", field(right.body(), "correct"));
        assertEquals(field(reveal.body(), "plainText"), field(right.body(), "plainText"));
        assertEquals("false", field(wrong.body(), "correct"));

        // The hint's letter pair is one step of the real key.
        String plainLetter = field(hint.body(), "plainLetter");
        String cipherLetter = field(hint.body(), "cipherLetter");
        assertEquals(field(reveal.body(), "plainText").substring(0, 1).toUpperCase(), plainLetter);
        assertEquals(cipherLetter.charAt(0) - 'A', (plainLetter.charAt(0) - 'A' + Integer.parseInt(shift)) % 26);
    }

    @Test
    public void itShouldRefuseAHintForAMessageFromAnotherChallenge() throws Exception {
        HttpResponse<String> hint = post("/api/challenge/hint", "id", "0", "cipherText", "Not the real message.");

        assertEquals(400, hint.statusCode());
    }

    @Test
    public void itShouldServeTheBrowserApp() throws Exception {
        HttpResponse<String> page = get("/");
        HttpResponse<String> logo = get("/images/logo.svg");

        assertEquals(200, page.statusCode());
        assertTrue(page.body().contains("Caesar Shift Cipher"));
        assertTrue(page.headers().firstValue("Content-Security-Policy").isPresent());
        assertEquals(200, logo.statusCode());
        assertEquals("image/svg+xml", logo.headers().firstValue("Content-Type").orElse(""));
    }

    @Test
    public void itShouldNotServeFilesOutsideTheWebFolder() throws Exception {
        assertEquals(404, get("/../com/brianlukonsolo/CaesarCipher.class").statusCode());
        assertEquals(404, get("/%2e%2e/com/brianlukonsolo/CaesarCipher.class").statusCode());
        assertEquals(404, get("/com/brianlukonsolo/CaesarCipher.class").statusCode());
        assertEquals(404, get("/missing.html").statusCode());
    }
}
