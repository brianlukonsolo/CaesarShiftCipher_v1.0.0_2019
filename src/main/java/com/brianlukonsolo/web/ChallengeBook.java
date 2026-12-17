package com.brianlukonsolo.web;

import com.brianlukonsolo.CaesarCipher;

import java.util.List;
import java.util.OptionalInt;
import java.util.random.RandomGenerator;

/**
 * The messages used in the challenge game: famous Roman sayings, each encrypted with a random shift.
 *
 * <p>The server keeps no game state. A challenge is identified by its quote number, and the
 * browser sends the cipher text back when checking an answer, so any server can verify it.
 */
final class ChallengeBook {

    /** A saying and who it is attributed to. */
    record Quote(String text, String source) {
    }

    /** A message to decode. */
    record Challenge(int id, String cipherText, String source) {
    }

    static final List<Quote> QUOTES = List.of(
            new Quote("Veni, vidi, vici.", "Julius Caesar"),
            new Quote("I came, I saw, I conquered.", "Julius Caesar"),
            new Quote("The die is cast.", "Julius Caesar, crossing the Rubicon"),
            new Quote("Men willingly believe what they wish.", "Julius Caesar, The Gallic War"),
            new Quote("Beware the ides of March.", "William Shakespeare, Julius Caesar"),
            new Quote("Et tu, Brute?", "William Shakespeare, Julius Caesar"),
            new Quote("Friends, Romans, countrymen, lend me your ears.", "William Shakespeare, Julius Caesar"),
            new Quote("Cowards die many times before their deaths.", "William Shakespeare, Julius Caesar"),
            new Quote("The fault, dear Brutus, is not in our stars, but in ourselves.",
                    "William Shakespeare, Julius Caesar"),
            new Quote("Love conquers all.", "Virgil"),
            new Quote("Seize the day.", "Horace"),
            new Quote("Who will guard the guards themselves?", "Juvenal"),
            new Quote("Fortune favours the bold.", "Latin proverb"),
            new Quote("Rome was not built in a day.", "Proverb"),
            new Quote("All roads lead to Rome.", "Proverb"),
            new Quote("When in Rome, do as the Romans do.", "Proverb"));

    private final CaesarCipher cipher = new CaesarCipher();
    private final RandomGenerator random;

    ChallengeBook(RandomGenerator random) {
        this.random = random;
    }

    /** A random quote, other than the one just played, encrypted with a random shift from 1 to 25. */
    Challenge next(int previousId) {
        int id;
        do {
            id = random.nextInt(QUOTES.size());
        } while (id == previousId && QUOTES.size() > 1);
        int shift = 1 + random.nextInt(CaesarCipher.ALPHABET_SIZE - 1);
        Quote quote = QUOTES.get(id);
        return new Challenge(id, cipher.encrypt(quote.text(), shift), quote.source());
    }

    /** True if decrypting the cipher text with this shift gives back the quote. */
    boolean isSolvedBy(int id, String cipherText, int shift) {
        return cipher.decrypt(cipherText, shift).equals(quote(id).text());
    }

    /** The shift, from 0 to 25, that turns the cipher text back into the quote, if there is one. */
    OptionalInt keyFor(int id, String cipherText) {
        for (int shift = 0; shift < CaesarCipher.ALPHABET_SIZE; shift++) {
            if (isSolvedBy(id, cipherText, shift)) {
                return OptionalInt.of(shift);
            }
        }
        return OptionalInt.empty();
    }

    Quote quote(int id) {
        if (id < 0 || id >= QUOTES.size()) {
            throw new ApiException(404, "There is no challenge number " + id + ".");
        }
        return QUOTES.get(id);
    }
}
