package com.brianlukonsolo.web;

import java.util.Collection;
import java.util.Locale;
import java.util.StringJoiner;

/** Writes the small JSON responses the API needs, without pulling in a JSON library. */
final class Json {

    private Json() {
    }

    static ObjectWriter object() {
        return new ObjectWriter();
    }

    /** A JSON string literal, with quotes, backslashes and control characters escaped. */
    static String string(String value) {
        StringBuilder out = new StringBuilder(value.length() + 2).append('"');
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"' -> out.append("\\\"");
                case '\\' -> out.append("\\\\");
                case '\n' -> out.append("\\n");
                case '\r' -> out.append("\\r");
                case '\t' -> out.append("\\t");
                case '<' -> out.append("\\u003c");
                default -> {
                    if (c < 0x20 || c == ' ' || c == ' ') {
                        out.append(String.format("\\u%04x", (int) c));
                    } else {
                        out.append(c);
                    }
                }
            }
        }
        return out.append('"').toString();
    }

    static String number(double value) {
        if (!Double.isFinite(value)) {
            throw new IllegalArgumentException("JSON numbers must be finite: " + value);
        }
        String text = String.format(Locale.ROOT, "%.4f", value);
        text = text.contains(".") ? text.replaceAll("0+$", "").replaceAll("\\.$", "") : text;
        return text.equals("-0") ? "0" : text;
    }

    /** A JSON array of values that are already written as JSON. */
    static String array(Collection<String> jsonValues) {
        StringJoiner joiner = new StringJoiner(",", "[", "]");
        jsonValues.forEach(joiner::add);
        return joiner.toString();
    }

    static String array(int[] values) {
        StringJoiner joiner = new StringJoiner(",", "[", "]");
        for (int value : values) {
            joiner.add(Integer.toString(value));
        }
        return joiner.toString();
    }

    static String array(double[] values) {
        StringJoiner joiner = new StringJoiner(",", "[", "]");
        for (double value : values) {
            joiner.add(number(value));
        }
        return joiner.toString();
    }

    /** Builds a JSON object one field at a time. */
    static final class ObjectWriter {
        private final StringJoiner fields = new StringJoiner(",", "{", "}");

        ObjectWriter put(String name, String value) {
            return raw(name, value == null ? "null" : string(value));
        }

        ObjectWriter put(String name, long value) {
            return raw(name, Long.toString(value));
        }

        ObjectWriter put(String name, double value) {
            return raw(name, number(value));
        }

        ObjectWriter put(String name, boolean value) {
            return raw(name, Boolean.toString(value));
        }

        /** Adds a field whose value is already written as JSON. */
        ObjectWriter raw(String name, String json) {
            fields.add(string(name) + ":" + json);
            return this;
        }

        @Override
        public String toString() {
            return fields.toString();
        }
    }
}
