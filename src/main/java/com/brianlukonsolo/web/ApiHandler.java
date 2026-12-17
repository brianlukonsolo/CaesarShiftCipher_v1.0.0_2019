package com.brianlukonsolo.web;

import com.brianlukonsolo.CaesarCipher;
import com.brianlukonsolo.CodeBreaker;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * The JSON API used by the browser frontend. Requests send URL-encoded form fields;
 * responses are JSON. Every error comes back as {@code {"error": "..."}} with a plain explanation.
 *
 * <table>
 *   <caption>Endpoints</caption>
 *   <tr><td>GET  /api/health</td><td>engine status and Java version</td></tr>
 *   <tr><td>POST /api/encrypt</td><td>{@code text}, {@code shift}</td></tr>
 *   <tr><td>POST /api/decrypt</td><td>{@code text}, {@code shift}</td></tr>
 *   <tr><td>POST /api/analyse</td><td>{@code text}: frequency analysis of all 26 shifts</td></tr>
 *   <tr><td>GET  /api/challenge</td><td>optional {@code previous}: a new message to decode</td></tr>
 *   <tr><td>POST /api/challenge/check</td><td>{@code id}, {@code cipherText}, {@code shift}</td></tr>
 *   <tr><td>POST /api/challenge/hint</td><td>{@code id}, {@code cipherText}: what the first letter stands for</td></tr>
 *   <tr><td>POST /api/challenge/reveal</td><td>{@code id}, {@code cipherText}</td></tr>
 * </table>
 */
final class ApiHandler implements HttpHandler {

    private static final Logger LOG = Logger.getLogger(ApiHandler.class.getName());
    private static final int MAX_BODY_BYTES = 128 * 1024;
    private static final int PREVIEW_LENGTH = 240;

    private final CaesarCipher cipher = new CaesarCipher();
    private final CodeBreaker codeBreaker = new CodeBreaker();
    private final ChallengeBook challenges;
    private final String version;

    ApiHandler(ChallengeBook challenges, String version) {
        this.challenges = challenges;
        this.version = version;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        try (exchange) {
            try {
                String json = route(exchange);
                send(exchange, 200, json);
            } catch (ApiException problem) {
                send(exchange, problem.status(), Json.object().put("error", problem.getMessage()).toString());
            } catch (RuntimeException unexpected) {
                LOG.log(Level.WARNING, "Unexpected error handling " + exchange.getRequestURI(), unexpected);
                send(exchange, 500, Json.object().put("error", "The Java engine hit an unexpected error.").toString());
            }
        }
    }

    private String route(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        return switch (path) {
            case "/api/health" -> health(get(exchange));
            case "/api/encrypt" -> transform(post(exchange), true);
            case "/api/decrypt" -> transform(post(exchange), false);
            case "/api/analyse" -> analyse(post(exchange));
            case "/api/challenge" -> newChallenge(get(exchange));
            case "/api/challenge/check" -> check(post(exchange));
            case "/api/challenge/hint" -> hint(post(exchange));
            case "/api/challenge/reveal" -> reveal(post(exchange));
            default -> throw new ApiException(404, "There is no API endpoint at " + path + ".");
        };
    }

    private String health(Params ignored) {
        return Json.object()
                .put("status", "ok")
                .put("version", version)
                .put("java", System.getProperty("java.version"))
                .toString();
    }

    private String transform(Params params, boolean encrypt) {
        String text = params.text("text");
        int shift = params.integer("shift");
        String result = encrypt ? cipher.encrypt(text, shift) : cipher.decrypt(text, shift);
        return Json.object()
                .put("result", result)
                .put("shift", shift)
                .put("effectiveShift", Math.floorMod(shift, CaesarCipher.ALPHABET_SIZE))
                .toString();
    }

    private String analyse(Params params) {
        CodeBreaker.Analysis analysis = codeBreaker.analyse(params.text("text"));
        List<String> candidates = new ArrayList<>();
        for (CodeBreaker.Candidate candidate : analysis.candidates()) {
            String plainText = candidate.plainText();
            boolean truncated = plainText.length() > PREVIEW_LENGTH;
            candidates.add(Json.object()
                    .put("shift", candidate.shift())
                    .put("preview", truncated ? plainText.substring(0, PREVIEW_LENGTH) : plainText)
                    .put("truncated", truncated)
                    .put("chiSquared", candidate.chiSquared())
                    .toString());
        }
        return Json.object()
                .put("letterTotal", analysis.letterTotal())
                .raw("letterCounts", Json.array(analysis.letterCounts()))
                .raw("englishPercentages", Json.array(CodeBreaker.englishLetterPercentages()))
                .put("bestShift", analysis.best().shift())
                .put("confidence", analysis.confidence().name().toLowerCase(Locale.ROOT).replace('_', '-'))
                .raw("candidates", Json.array(candidates))
                .toString();
    }

    private String newChallenge(Params params) {
        ChallengeBook.Challenge challenge = challenges.next(params.integer("previous", -1));
        return Json.object()
                .put("id", challenge.id())
                .put("cipherText", challenge.cipherText())
                .put("source", challenge.source())
                .toString();
    }

    private String check(Params params) {
        int id = params.integer("id");
        String cipherText = params.text("cipherText");
        int shift = params.integer("shift");
        ChallengeBook.Quote quote = challenges.quote(id);
        boolean solved = challenges.isSolvedBy(id, cipherText, shift);
        Json.ObjectWriter json = Json.object().put("correct", solved);
        if (solved) {
            json.put("plainText", quote.text()).put("source", quote.source());
        }
        return json.toString();
    }

    /**
     * A crib, as code breakers call a known piece of the plain text: the first letter of the
     * message and the letter it stands for. One such pair is enough to find a Caesar key.
     */
    private String hint(Params params) {
        int id = params.integer("id");
        String cipherText = params.text("cipherText");
        String plainText = challenges.quote(id).text();
        requireKey(id, cipherText);
        for (int i = 0; i < plainText.length(); i++) {
            if (Character.isLetter(plainText.charAt(i))) {
                return Json.object()
                        .put("cipherLetter", String.valueOf(Character.toUpperCase(cipherText.charAt(i))))
                        .put("plainLetter", String.valueOf(Character.toUpperCase(plainText.charAt(i))))
                        .toString();
            }
        }
        throw new ApiException(400, "Challenge " + id + " has no letters to give a hint about.");
    }

    private String reveal(Params params) {
        int id = params.integer("id");
        String cipherText = params.text("cipherText");
        ChallengeBook.Quote quote = challenges.quote(id);
        int shift = requireKey(id, cipherText);
        return Json.object()
                .put("plainText", quote.text())
                .put("source", quote.source())
                .put("shift", shift)
                .toString();
    }

    private int requireKey(int id, String cipherText) {
        return challenges.keyFor(id, cipherText)
                .orElseThrow(() -> new ApiException(400, "That message doesn't belong to challenge " + id + "."));
    }

    private static Params get(HttpExchange exchange) {
        requireMethod(exchange, "GET");
        return Params.parse(exchange.getRequestURI().getRawQuery());
    }

    private static Params post(HttpExchange exchange) throws IOException {
        requireMethod(exchange, "POST");
        try (InputStream body = exchange.getRequestBody()) {
            byte[] bytes = body.readNBytes(MAX_BODY_BYTES + 1);
            if (bytes.length > MAX_BODY_BYTES) {
                throw new ApiException(413, "Messages can be up to 20,000 characters long.");
            }
            return Params.parse(new String(bytes, StandardCharsets.UTF_8));
        }
    }

    private static void requireMethod(HttpExchange exchange, String method) {
        if (!exchange.getRequestMethod().equalsIgnoreCase(method)) {
            exchange.getResponseHeaders().set("Allow", method);
            throw new ApiException(405, "This endpoint only accepts " + method + " requests.");
        }
    }

    private static void send(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }
}
