# 📜 Changelog

All notable changes to this project are listed here, newest first.

---

## 1.2.0 · 17 December 2026

### ✨ Added

- **A browser app.** Start it with `java -jar target/caesar-shift-cipher.jar --web` and open http://localhost:8080. It has three tools, all styled like the logo:
  - 🧭 **Workbench**: an interactive cipher wheel you can drag, turn with the keyboard or set by typing. Your message changes as you type, and you can watch every letter move.
  - 🕵️ **Code breaker**: finds the key of a message you didn't encrypt, with a chart of its letter frequencies and a ranking of all 26 shifts.
  - 🏆 **Challenge**: a game where you decode Roman quotes against the clock, with points, streaks, hints and laurels.
- **`CodeBreaker`**, which finds an unknown shift by comparing letter frequencies with English, and says how sure it is.
- **A JSON web API** for encrypting, decrypting, analysing messages and playing the challenge. See the README for the endpoints.
- **Docker support.** `docker compose up -d` builds the app, runs the tests and starts it in a small container. It runs as an ordinary user with a read-only file system, and Docker checks its health. `docker run --rm -it caesar-shift-cipher:1.2.0 --cli` starts the command-line program instead.

### ✨ Changed

- **Java 27, the newest release, is now required** (it was Java 17). The Docker image builds and runs on Java 27 too.
- The command-line banner now mentions the `--web` option.
- The web server uses only the JDK, so the project still needs no libraries apart from JUnit for the tests. It handles each request on its own virtual thread.

### 🧪 Tests

- Grew from 23 to 38 tests, adding the code breaker and every web API endpoint, including bad requests and attempts to read files outside the app.

### 📝 Docs

- README sections for the browser app, Docker and the web API, with screenshots.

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
