package com.brianlukonsolo;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;

import org.junit.Test;

public class ApplicationTest {

    /** Runs the program with the given lines typed in, and returns everything it printed. */
    private static String runWithInput(String... lines) {
        String typed = lines.length == 0 ? "" : String.join("\n", lines) + "\n";
        ByteArrayOutputStream printed = new ByteArrayOutputStream();
        PrintStream output = new PrintStream(printed, true, StandardCharsets.UTF_8);

        new Application(new BufferedReader(new StringReader(typed)), output).run();

        return printed.toString(StandardCharsets.UTF_8);
    }

    @Test
    public void itShouldEncryptAMessage() {
        String output = runWithInput("1", "Hello, World!", "3", "q");

        assertTrue(output.contains("Encryption complete."));
        assertTrue(output.contains("Plain text:     Hello, World!"));
        assertTrue(output.contains("Encrypted text: Khoor, Zruog!"));
    }

    @Test
    public void itShouldDecryptAMessage() {
        String output = runWithInput("2", "Khoor, Zruog!", "3", "q");

        assertTrue(output.contains("Decryption complete."));
        assertTrue(output.contains("Encrypted text: Khoor, Zruog!"));
        assertTrue(output.contains("Decrypted text: Hello, World!"));
    }

    @Test
    public void itShouldKeepGoingUntilTheUserQuits() {
        String output = runWithInput("1", "abc", "1", "2", "bcd", "1", "");

        assertTrue(output.contains("Encrypted text: bcd"));
        assertTrue(output.contains("Decrypted text: abc"));
        assertTrue(output.contains("Goodbye!"));
    }

    @Test
    public void itShouldAskAgainWhenTheModeIsNotAnOption() {
        String output = runWithInput("3", "1", "abc", "1", "q");

        assertTrue(output.contains("\"3\" is not an option"));
        assertTrue(output.contains("Encrypted text: bcd"));
    }

    @Test
    public void itShouldAskAgainWhenTheMessageIsEmpty() {
        String output = runWithInput("1", "", "abc", "1", "q");

        assertTrue(output.contains("The message is empty"));
        assertTrue(output.contains("Encrypted text: bcd"));
    }

    @Test
    public void itShouldAskAgainWhenTheShiftIsNotAWholeNumber() {
        String output = runWithInput("1", "abc", "three", "1.5", "1", "q");

        assertTrue(output.contains("\"three\" is not a whole number"));
        assertTrue(output.contains("\"1.5\" is not a whole number"));
        assertTrue(output.contains("Encrypted text: bcd"));
    }

    @Test
    public void itShouldExitCleanlyWhenTheInputEnds() {
        String output = runWithInput("1", "abc");

        assertTrue(output.contains("Goodbye!"));
        assertFalse(output.contains("Exception"));
    }
}
