package com.brianlukonsolo;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertThrows;

import org.junit.Test;

public class CaesarCipherTest {

    private static final String PANGRAM = "The quick brown fox jumps over the lazy dog";

    private final CaesarCipher cipher = new CaesarCipher();

    @Test
    public void itShouldEncryptAGivenStringWhenProvidedWithAShiftAmount() {
        assertEquals("bcde", cipher.encrypt("abcd", 1));
    }

    @Test
    public void itShouldDecryptAGivenStringWhenProvidedWithAShiftAmount() {
        assertEquals("abcd", cipher.decrypt("bcde", 1));
    }

    @Test
    public void itShouldMatchTheClassicShiftOfThreeExample() {
        assertEquals("Wkh txlfn eurzq ira mxpsv ryhu wkh odcb grj", cipher.encrypt(PANGRAM, 3));
    }

    @Test
    public void itShouldWrapAroundTheEndOfTheAlphabetWhenEncrypting() {
        assertEquals("abc", cipher.encrypt("xyz", 3));
        assertEquals("b", cipher.encrypt("z", 2));
    }

    @Test
    public void itShouldWrapAroundTheStartOfTheAlphabetWhenDecrypting() {
        assertEquals("xyz", cipher.decrypt("abc", 3));
        assertEquals("y", cipher.decrypt("a", 2));
    }

    @Test
    public void itShouldKeepTheCaseOfEachLetter() {
        assertEquals("Khoor, Zruog!", cipher.encrypt("Hello, World!", 3));
        assertEquals("Hello, World!", cipher.decrypt("Khoor, Zruog!", 3));
    }

    @Test
    public void itShouldNotModifyCharactersThatAreNotLetters() {
        assertEquals("bcde-bcde", cipher.encrypt("abcd-abcd", 1));
        assertEquals("0123456789 !?.,;:'\"()-", cipher.encrypt("0123456789 !?.,;:'\"()-", 5));
    }

    @Test
    public void itShouldLeaveLettersOutsideTheEnglishAlphabetUnchanged() {
        assertEquals("dbgé", cipher.encrypt("café", 1));
    }

    @Test
    public void itShouldReturnAnEmptyStringForAnEmptyMessage() {
        assertEquals("", cipher.encrypt("", 3));
        assertEquals("", cipher.decrypt("", 3));
    }

    @Test
    public void itShouldLeaveTextUnchangedForAShiftOfZeroOrAMultipleOf26() {
        assertEquals(PANGRAM, cipher.encrypt(PANGRAM, 0));
        assertEquals(PANGRAM, cipher.encrypt(PANGRAM, 26));
        assertEquals(PANGRAM, cipher.encrypt(PANGRAM, -52));
    }

    @Test
    public void itShouldTreatShiftsOf26OrMoreLikeTheirRemainder() {
        assertEquals(cipher.encrypt(PANGRAM, 3), cipher.encrypt(PANGRAM, 29));
        assertEquals(cipher.encrypt(PANGRAM, 3), cipher.encrypt(PANGRAM, 263));
    }

    @Test
    public void itShouldTreatANegativeShiftAsShiftingBackwards() {
        assertEquals(cipher.decrypt(PANGRAM, 3), cipher.encrypt(PANGRAM, -3));
        assertEquals(cipher.encrypt(PANGRAM, 23), cipher.encrypt(PANGRAM, -3));
    }

    @Test
    public void itShouldUndoRot13ByApplyingItTwice() {
        assertEquals(PANGRAM, cipher.encrypt(cipher.encrypt(PANGRAM, 13), 13));
    }

    @Test
    public void itShouldRecoverTheOriginalTextForEveryShift() {
        for (int shift = -100; shift <= 100; shift++) {
            String encrypted = cipher.encrypt(PANGRAM, shift);
            assertEquals("shift " + shift, PANGRAM, cipher.decrypt(encrypted, shift));
        }
    }

    @Test
    public void itShouldHandleTheLargestAndSmallestPossibleShifts() {
        for (int shift : new int[] {Integer.MAX_VALUE, Integer.MIN_VALUE}) {
            String encrypted = cipher.encrypt(PANGRAM, shift);
            assertEquals("shift " + shift, PANGRAM, cipher.decrypt(encrypted, shift));
        }
    }

    @Test
    public void itShouldRejectANullMessage() {
        assertThrows(NullPointerException.class, () -> cipher.encrypt(null, 3));
        assertThrows(NullPointerException.class, () -> cipher.decrypt(null, 3));
    }
}
