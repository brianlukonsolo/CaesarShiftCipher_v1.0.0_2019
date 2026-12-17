package com.brianlukonsolo;

import java.util.Objects;

/**
 * The Caesar shift cipher: every letter is replaced by the letter a fixed number of
 * places further along the alphabet, wrapping around from {@code Z} back to {@code A}.
 *
 * <ul>
 *   <li>Upper- and lowercase letters are shifted and keep their case.</li>
 *   <li>Everything else (digits, spaces, punctuation, accented letters) is left unchanged.</li>
 *   <li>Any shift is accepted: negative shifts move backwards, and shifts of 26 or more wrap around.</li>
 * </ul>
 *
 * <pre>{@code
 * CaesarCipher cipher = new CaesarCipher();
 * cipher.encrypt("Hello, World!", 3);  // "Khoor, Zruog!"
 * cipher.decrypt("Khoor, Zruog!", 3);  // "Hello, World!"
 * }</pre>
 */
public final class CaesarCipher {

    /** Number of letters in the English alphabet. */
    public static final int ALPHABET_SIZE = 26;

    /**
     * Encrypts text by shifting every letter forwards.
     *
     * @param plainText the text to encrypt
     * @param shift     how many places to shift each letter
     * @return the encrypted text
     */
    public String encrypt(String plainText, int shift) {
        return shiftLetters(plainText, normalise(shift));
    }

    /**
     * Decrypts text by shifting every letter backwards. This undoes
     * {@link #encrypt(String, int)} when given the same shift.
     *
     * @param cipherText the text to decrypt
     * @param shift      the shift that was used to encrypt it
     * @return the original text
     */
    public String decrypt(String cipherText, int shift) {
        return shiftLetters(cipherText, ALPHABET_SIZE - normalise(shift));
    }

    /** Maps any shift, including negative and very large ones, onto the range 0 to 25. */
    private static int normalise(int shift) {
        return Math.floorMod(shift, ALPHABET_SIZE);
    }

    private static String shiftLetters(String text, int offset) {
        Objects.requireNonNull(text, "text must not be null");
        StringBuilder result = new StringBuilder(text.length());
        for (char character : text.toCharArray()) {
            result.append(shiftLetter(character, offset));
        }
        return result.toString();
    }

    private static char shiftLetter(char character, int offset) {
        if (character >= 'a' && character <= 'z') {
            return rotate(character, 'a', offset);
        }
        if (character >= 'A' && character <= 'Z') {
            return rotate(character, 'A', offset);
        }
        return character;
    }

    private static char rotate(char letter, char firstLetter, int offset) {
        int position = letter - firstLetter;
        return (char) (firstLetter + (position + offset) % ALPHABET_SIZE);
    }
}
