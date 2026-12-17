package com.brianlukonsolo;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.io.Serial;
import java.io.UncheckedIOException;
import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;

import com.brianlukonsolo.web.WebServer;

/**
 * Interactive command-line front end for {@link CaesarCipher}.
 *
 * <p>Each round asks for a mode (encrypt or decrypt), a message and a shift amount, then
 * prints the result. Invalid answers are explained and asked for again; the program only
 * ends when the user chooses to quit or the input stream ends.
 */
public final class Application {

    static final String VERSION = "1.2.0";

    private static final int BOX_WIDTH = 74;
    private static final String DIVIDER = "[" + "01".repeat(BOX_WIDTH / 2) + "]";

    private static final String LOGO = """
            ============================================================================
            ----------------------------------------------------------------------------
                                                                                 .d
                    C A E S A R    S H I F T    C I P H E R                      00
             .adPPY1a. 01.dPPY1a.   .adPPY1a. 01.dPPY1a. 01       d0 01.dPPY1a. MM00MMM
            0PP0000000 00       00 01         00          .01   d0.  00       d0  00
            .0Y11d00. 00       00  .0Y11d00. 00             Y00.    00.Y11dP0.   0Y000
                                                            d0.     00
                                                           d0.      00""";

    private final BufferedReader input;
    private final PrintStream output;
    private final CaesarCipher cipher = new CaesarCipher();

    Application(BufferedReader input, PrintStream output) {
        this.input = input;
        this.output = output;
    }

    /**
     * Starts the interactive command-line program, or the browser version when run with
     * {@code --web}.
     */
    public static void main(String[] args) throws IOException {
        if (Arrays.asList(args).contains("--web")) {
            WebServer.run(VERSION);
            return;
        }
        BufferedReader keyboard = new BufferedReader(new InputStreamReader(System.in));
        new Application(keyboard, System.out).run();
    }

    /** Runs rounds until the user quits or the input ends. */
    void run() {
        printBanner();
        try {
            while (true) {
                Optional<Mode> mode = askForMode();
                if (mode.isEmpty()) {
                    break;
                }
                runRound(mode.get());
            }
        } catch (EndOfInputException endOfInput) {
            output.println();
        }
        output.println("Goodbye! Exiting program ...");
    }

    private void runRound(Mode mode) {
        String message = askForMessage(mode);
        int shift = askForShift();
        String result = mode.apply(cipher, message, shift);

        output.println();
        output.println(mode.doneMessage);
        output.println(">>> " + padRight(mode.inputLabel + ":") + message);
        output.println(">>> " + padRight("Shift amount:") + shift);
        output.println(">>> " + padRight(mode.outputLabel + ":") + result);
        output.println(DIVIDER);
        output.println();
    }

    private Optional<Mode> askForMode() {
        output.println(">>> Choose a mode:");
        output.println("      [1] Encrypt a message");
        output.println("      [2] Decrypt a message");
        output.println("      [q] Quit (or just press Enter)");
        while (true) {
            String answer = readLine().trim().toLowerCase(Locale.ROOT);
            switch (answer) {
                case "1":
                    return Optional.of(Mode.ENCRYPT);
                case "2":
                    return Optional.of(Mode.DECRYPT);
                case "", "q", "quit", "exit":
                    return Optional.empty();
                default:
                    output.println("    \"" + answer + "\" is not an option. Please type 1, 2 or q.");
            }
        }
    }

    private String askForMessage(Mode mode) {
        output.println(">>> Type the message to " + mode.verb + ", then press Enter:");
        while (true) {
            String message = readLine();
            if (!message.isBlank()) {
                return message;
            }
            output.println("    The message is empty. Please type some text.");
        }
    }

    private int askForShift() {
        output.println(">>> Type the shift amount as a whole number (Caesar used 3):");
        while (true) {
            String answer = readLine().trim();
            try {
                return Integer.parseInt(answer);
            } catch (NumberFormatException notAWholeNumber) {
                output.println("    \"" + answer + "\" is not a whole number. Please try again.");
            }
        }
    }

    private String readLine() {
        output.print("    > ");
        output.flush();
        try {
            String line = input.readLine();
            if (line == null) {
                throw new EndOfInputException();
            }
            return line;
        } catch (IOException readFailure) {
            throw new UncheckedIOException(readFailure);
        }
    }

    private void printBanner() {
        output.println(LOGO);
        output.println(DIVIDER);
        output.println(boxed(""));
        output.println(boxed("[ Version " + VERSION + " ]"));
        output.println(boxed("[ First released: 25/08/2019 ]"));
        output.println(boxed("[ Author: Brian Lukonsolo ]"));
        output.println(boxed(""));
        output.println(DIVIDER);
        output.println();
        output.println(">> Welcome to Brian Lukonsolo's implementation of the Caesar Shift Cipher <<");
        output.println("   Prefer a browser? Start the program with --web instead.");
        output.println();
    }

    /** Centres text inside a {@code [ ... ]} box line as wide as the divider. */
    private static String boxed(String text) {
        int left = (BOX_WIDTH - text.length()) / 2;
        int right = BOX_WIDTH - text.length() - left;
        return "[" + " ".repeat(left) + text + " ".repeat(right) + "]";
    }

    private static String padRight(String label) {
        return String.format("%-16s", label);
    }

    /** The two things the program can do with a message. */
    private enum Mode {
        ENCRYPT("encrypt", "Plain text", "Encrypted text", "Encryption complete."),
        DECRYPT("decrypt", "Encrypted text", "Decrypted text", "Decryption complete.");

        final String verb;
        final String inputLabel;
        final String outputLabel;
        final String doneMessage;

        Mode(String verb, String inputLabel, String outputLabel, String doneMessage) {
            this.verb = verb;
            this.inputLabel = inputLabel;
            this.outputLabel = outputLabel;
            this.doneMessage = doneMessage;
        }

        String apply(CaesarCipher cipher, String message, int shift) {
            return this == ENCRYPT ? cipher.encrypt(message, shift) : cipher.decrypt(message, shift);
        }
    }

    /** Signals that standard input was closed, so there is nothing more to read. */
    private static final class EndOfInputException extends RuntimeException {
        @Serial
        private static final long serialVersionUID = 1L;

        EndOfInputException() {
            super("No more input", null, false, false);
        }
    }
}
