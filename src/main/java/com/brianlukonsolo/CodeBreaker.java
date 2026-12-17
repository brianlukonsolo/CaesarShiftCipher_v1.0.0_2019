package com.brianlukonsolo;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/**
 * Breaks a Caesar cipher without knowing the shift, using frequency analysis.
 *
 * <p>Every one of the 26 possible shifts is tried. For each one, the letter counts of the
 * decrypted text are compared with how often letters appear in typical English, using the
 * chi-squared statistic. The shift whose result looks most like English (the lowest score)
 * is the most likely key.
 */
public final class CodeBreaker {

    /** How often each letter, A to Z, appears in typical English text, in percent. */
    private static final double[] ENGLISH_LETTER_PERCENTAGES = {
        8.17, 1.29, 2.78, 4.25, 12.70, 2.23, 2.02, 6.09, 6.97, 0.15, 0.77, 4.03, 2.41,
        6.75, 7.51, 1.93, 0.10, 5.99, 6.33, 9.06, 2.76, 0.98, 2.36, 0.15, 1.97, 0.07,
    };

    /** Below this many letters, frequency analysis is too unreliable to trust. */
    static final int MINIMUM_RELIABLE_LETTERS = 12;

    private final CaesarCipher cipher = new CaesarCipher();

    /** How sure the analysis is that its best guess is right. */
    public enum Confidence {
        /** Not enough letters to judge. */
        TOO_SHORT,
        /** Several shifts score about as well as the best one. */
        UNCERTAIN,
        /** The best shift is ahead, but not by much. */
        LIKELY,
        /** The best shift is far ahead of every other one. */
        STRONG
    }

    /**
     * One possible key and what the message says when decrypted with it.
     *
     * @param shift      the shift tried, from 0 to 25
     * @param plainText  the message decrypted with that shift
     * @param chiSquared how far the result is from typical English; lower is closer
     */
    public record Candidate(int shift, String plainText, double chiSquared) {
    }

    /**
     * The result of analysing a message.
     *
     * @param letterCounts how many times each letter, A to Z, appears in the message
     * @param letterTotal  how many letters the message contains
     * @param candidates   all 26 shifts, most likely first
     * @param confidence   how sure the analysis is about the first candidate
     */
    public record Analysis(int[] letterCounts, int letterTotal, List<Candidate> candidates, Confidence confidence) {

        public Analysis {
            letterCounts = letterCounts.clone();
            candidates = List.copyOf(candidates);
        }

        @Override
        public int[] letterCounts() {
            return letterCounts.clone();
        }

        /** The most likely key. */
        public Candidate best() {
            return candidates.get(0);
        }
    }

    /**
     * Tries every shift on the message and ranks them by how much the result looks like English.
     *
     * @param cipherText the encrypted message
     * @return all 26 candidates, most likely first
     */
    public Analysis analyse(String cipherText) {
        Objects.requireNonNull(cipherText, "cipherText must not be null");
        int[] counts = countLetters(cipherText);
        int total = 0;
        for (int count : counts) {
            total += count;
        }

        List<Candidate> candidates = new ArrayList<>(CaesarCipher.ALPHABET_SIZE);
        for (int shift = 0; shift < CaesarCipher.ALPHABET_SIZE; shift++) {
            candidates.add(new Candidate(shift, cipher.decrypt(cipherText, shift), chiSquared(counts, total, shift)));
        }
        candidates.sort(Comparator.comparingDouble(Candidate::chiSquared).thenComparingInt(Candidate::shift));

        return new Analysis(counts, total, candidates, confidence(total, candidates));
    }

    /** Counts each letter A to Z in the text, ignoring case and anything that isn't an English letter. */
    public static int[] countLetters(String text) {
        int[] counts = new int[CaesarCipher.ALPHABET_SIZE];
        for (int i = 0; i < text.length(); i++) {
            char character = text.charAt(i);
            if (character >= 'a' && character <= 'z') {
                counts[character - 'a']++;
            } else if (character >= 'A' && character <= 'Z') {
                counts[character - 'A']++;
            }
        }
        return counts;
    }

    /** How often each letter, A to Z, appears in typical English text, in percent. */
    public static double[] englishLetterPercentages() {
        return ENGLISH_LETTER_PERCENTAGES.clone();
    }

    /**
     * The chi-squared distance between typical English and the message decrypted with a shift.
     * Decrypting with {@code shift} turns cipher letter {@code (letter + shift)} into {@code letter},
     * so the counts can be read straight from the cipher text without decrypting it.
     */
    static double chiSquared(int[] cipherCounts, int letterTotal, int shift) {
        if (letterTotal == 0) {
            return 0;
        }
        double sum = 0;
        for (int letter = 0; letter < CaesarCipher.ALPHABET_SIZE; letter++) {
            double expected = letterTotal * ENGLISH_LETTER_PERCENTAGES[letter] / 100;
            int observed = cipherCounts[(letter + shift) % CaesarCipher.ALPHABET_SIZE];
            double difference = observed - expected;
            sum += difference * difference / expected;
        }
        return sum;
    }

    private static Confidence confidence(int letterTotal, List<Candidate> ranked) {
        if (letterTotal < MINIMUM_RELIABLE_LETTERS) {
            return Confidence.TOO_SHORT;
        }
        double best = ranked.get(0).chiSquared();
        double runnerUp = ranked.get(1).chiSquared();
        double lead = runnerUp / Math.max(best, 1e-9);
        if (lead >= 2.0) {
            return Confidence.STRONG;
        }
        if (lead >= 1.35) {
            return Confidence.LIKELY;
        }
        return Confidence.UNCERTAIN;
    }
}
