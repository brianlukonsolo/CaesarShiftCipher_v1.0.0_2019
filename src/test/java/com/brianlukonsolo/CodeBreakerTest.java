package com.brianlukonsolo;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class CodeBreakerTest {

    private static final String ENGLISH = "Julius Caesar kept his letters secret by shifting every letter "
            + "three places along the alphabet. His enemies could not read them, but today anyone with "
            + "a pencil can count the letters and find the key in a few minutes.";

    private final CaesarCipher cipher = new CaesarCipher();
    private final CodeBreaker codeBreaker = new CodeBreaker();

    @Test
    public void itShouldFindTheShiftUsedToEncryptAnEnglishMessage() {
        for (int shift : new int[] {0, 3, 7, 13, 25}) {
            CodeBreaker.Analysis analysis = codeBreaker.analyse(cipher.encrypt(ENGLISH, shift));

            assertEquals("shift " + shift, shift, analysis.best().shift());
            assertEquals("shift " + shift, ENGLISH, analysis.best().plainText());
            assertEquals("shift " + shift, CodeBreaker.Confidence.STRONG, analysis.confidence());
        }
    }

    @Test
    public void itShouldRankAllTwentySixShiftsFromMostToLeastLikely() {
        CodeBreaker.Analysis analysis = codeBreaker.analyse(cipher.encrypt(ENGLISH, 5));

        assertEquals(26, analysis.candidates().size());
        for (int i = 1; i < analysis.candidates().size(); i++) {
            double previous = analysis.candidates().get(i - 1).chiSquared();
            assertTrue(previous <= analysis.candidates().get(i).chiSquared());
        }
    }

    @Test
    public void itShouldCountLettersIgnoringCaseAndEverythingElse() {
        int[] counts = CodeBreaker.countLetters("Aa b, Z! 9 é");

        int[] expected = new int[26];
        expected[0] = 2;
        expected[1] = 1;
        expected[25] = 1;
        assertArrayEquals(expected, counts);
    }

    @Test
    public void itShouldSayAShortMessageIsTooShortToBeSure() {
        CodeBreaker.Analysis analysis = codeBreaker.analyse(cipher.encrypt("Hi there", 4));

        assertEquals(CodeBreaker.Confidence.TOO_SHORT, analysis.confidence());
    }

    @Test
    public void itShouldCopeWithAMessageThatHasNoLetters() {
        CodeBreaker.Analysis analysis = codeBreaker.analyse("123 !?");

        assertEquals(0, analysis.letterTotal());
        assertEquals(26, analysis.candidates().size());
        assertEquals(CodeBreaker.Confidence.TOO_SHORT, analysis.confidence());
    }

    @Test
    public void itShouldUseEnglishLetterFrequenciesThatAddUpToAbout100Percent() {
        double total = 0;
        for (double percentage : CodeBreaker.englishLetterPercentages()) {
            total += percentage;
        }
        // The published percentages are rounded, so they add up to 99.82 rather than exactly 100.
        assertEquals(100.0, total, 0.5);
    }
}
