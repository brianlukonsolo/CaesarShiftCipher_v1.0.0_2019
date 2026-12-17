package com.brianlukonsolo.web;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** The fields of a URL-encoded form body or query string, with friendly validation. */
final class Params {

    /** The longest message the API will work on. */
    static final int MAX_TEXT_LENGTH = 20_000;

    private final Map<String, String> values;

    private Params(Map<String, String> values) {
        this.values = values;
    }

    /** Parses {@code a=1&b=two}, decoding {@code +} and percent escapes. Later duplicates win. */
    static Params parse(String encoded) {
        Map<String, String> values = new HashMap<>();
        if (encoded != null && !encoded.isEmpty()) {
            for (String pair : encoded.split("&")) {
                if (pair.isEmpty()) {
                    continue;
                }
                int equals = pair.indexOf('=');
                String name = equals < 0 ? pair : pair.substring(0, equals);
                String value = equals < 0 ? "" : pair.substring(equals + 1);
                try {
                    values.put(decode(name), decode(value));
                } catch (IllegalArgumentException badEscape) {
                    throw new ApiException(400, "The request contains a badly encoded value.");
                }
            }
        }
        return new Params(values);
    }

    private static String decode(String text) {
        return URLDecoder.decode(text, StandardCharsets.UTF_8);
    }

    /** The message to work on. It may be empty, but it must be present and not too long. */
    String text(String name) {
        String text = values.get(name);
        if (text == null) {
            throw new ApiException(400, "The request is missing the \"" + name + "\" field.");
        }
        if (text.length() > MAX_TEXT_LENGTH) {
            throw new ApiException(413, "Messages can be up to 20,000 characters long.");
        }
        return text;
    }

    /** A whole number such as 3, -5 or 29. */
    int integer(String name) {
        String text = values.get(name);
        if (text == null || text.isBlank()) {
            throw new ApiException(400, "The request is missing the \"" + name + "\" field.");
        }
        try {
            return Integer.parseInt(text.trim());
        } catch (NumberFormatException notAWholeNumber) {
            throw new ApiException(400, "The " + name + " must be a whole number, such as 3 or -5.");
        }
    }

    /** A whole number, or the fallback when the field is missing or blank. */
    int integer(String name, int fallback) {
        String text = values.get(name);
        return text == null || text.isBlank() ? fallback : integer(name);
    }
}
