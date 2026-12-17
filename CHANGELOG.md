# 📜 Changelog

All notable changes to this project are listed here, newest first.

---

## 1.1.0 · 16 December 2026

### 🐛 Fixed

- **Letters now wrap around the alphabet correctly.** Before, a letter that went past `Z` (or before `A`) was mirrored instead of wrapped, so `xyz` with a shift of 3 became `cba` instead of `abc`.
- **Capital letters now work.** Before, every capital letter turned into the same lowercase letter (`HELLO` became `ccccc`), and decrypting any capital letter crashed the program.
- **Every shift now works**, including negative shifts and shifts of 26 or more.
- **Decrypt mode labels its input correctly.** It used to say "Decrypted text was" for the text you typed in.

### ✨ Changed

- **A wrong answer no longer ends the program.** An unknown mode, an empty message, or a shift that isn't a whole number now shows a hint and asks again.
- **The program exits cleanly** when its input ends, instead of printing an error.
- **Java 17 or newer is now required.** `mvn package` builds a runnable `target/caesar-shift-cipher.jar`.
- `Application` moved into the `com.brianlukonsolo` package, and the unused `Constants` class was removed.
- JUnit updated from 4.12 to 4.13.2.
- `.gitignore` now ignores `target/`, `.idea/` and `*.iml`. The old `.idea\` line didn't match anything.

### 🧪 Tests

- Grew from 3 to 23 tests, covering wrap-around, capital letters, punctuation and accents, ROT13, negative and very large shifts, and complete command-line sessions.

### 📝 Docs

- New logo, rewritten README, and this changelog.

---

## 1.0.0 · 25 August 2019

- 🎉 First release: encrypt and decrypt lowercase messages from the command line.
