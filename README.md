<p align="center">🌐 <strong><a href="https://brianlukonsolo.github.io/CaesarShiftCipher_v1.0.0_2019/">Explore the live project page →</a></strong></p>

<p align="center">
  <img src="docs/images/logo.svg" alt="Caesar Shift Cipher logo: a Roman cipher wheel turned three places, so A lines up with D. In the centre, a laurel wreath surrounds a steaming coffee cup, the numeral III, and a ribbon reading JAVA" width="240">
</p>

<h1 align="center">Caesar Shift Cipher</h1>

<p align="center">
  <em>Encrypt, decrypt and crack messages the way Julius Caesar did, over 2,000 years ago.</em> 🏛️
</p>

<p align="center">
  <img alt="Java 27+" src="https://img.shields.io/badge/Java-27%2B-b07219?logo=openjdk&logoColor=white">
  <img alt="Built with Maven" src="https://img.shields.io/badge/build-Maven-c71a36?logo=apachemaven&logoColor=white">
  <img alt="Tested with JUnit 4" src="https://img.shields.io/badge/tests-JUnit%204-25a162?logo=junit5&logoColor=white">
  <img alt="Runs in Docker" src="https://img.shields.io/badge/runs%20in-Docker-2496ed?logo=docker&logoColor=white">
  <img alt="Version 1.2.0" src="https://img.shields.io/badge/version-1.2.0-d4a24c">
</p>

<p align="center">
  <a href="#-the-browser-app">Browser app</a> •
  <a href="#-how-it-works">How it works</a> •
  <a href="#-getting-started">Getting started</a> •
  <a href="#-using-it-in-your-own-code">In your code</a> •
  <a href="#-the-web-api">Web API</a> •
  <a href="#-running-the-tests">Tests</a> •
  <a href="#-project-structure">Structure</a>
</p>

---

<p align="center">
  <img src="docs/images/screenshot-workbench.png" alt="The workbench: a large cipher wheel on the left, turned to shift 3. On the right, the message 'Veni, vidi, vici.' becomes 'Yhql, ylgl, ylfl.', with each letter shown above its result and a key strip for the whole alphabet." width="100%">
</p>

<!-- project-demo:start -->
## 🎬 30-second recorded demo


<!-- source-stats:start -->
📏 **3,695 source lines of code** · **Languages:** JavaScript, Java, CSS, HTML, XML, Dockerfile, YAML.

<details>
<summary>Exact source lines by language</summary>

| Language | Source lines |
| --- | ---: |
| JavaScript | 1,184 |
| Java | 1,172 |
| CSS | 1,065 |
| HTML | 170 |
| XML | 65 |
| Dockerfile | 24 |
| YAML | 15 |
| **Total** | **3,695** |

</details>

<sub>First-party source + tests; scc 4.1.0; excludes blank/comment, vendor, generated, docs and data Counted 18 Dec 2026.</sub>
<!-- source-stats:end -->

<p align="center"><img src="docs/site/demo.gif" width="840" alt="Caesar Shift Cipher — 30-second recorded demonstration"></p>

30-second browser Caesar-cipher demonstration. JavaScript follows the Java letter-shifting rules; no Java server runs in this recording.
<!-- project-demo:end -->

## ✨ Features

- 🖥️ **A browser app** with an interactive cipher wheel, a code breaker and a decoding game
- 🔐 **Encrypts and decrypts** any text with any shift, including negative shifts and shifts bigger than 26
- 🕵️ **Cracks messages without the key**, using letter-frequency analysis
- 🔠 **Keeps capitals as capitals** and lowercase as lowercase
- 💬 **Leaves everything else alone**: spaces, punctuation, numbers and accented letters stay exactly as they are
- 💻 **A command-line program** too, for when you'd rather type
- 🐳 **Runs in Docker** with one command, with no Java needed on your computer
- 🧪 **Covered by 38 automated tests**

## 🌐 The browser app

Everything in the browser runs on the Java engine: the page sends each request to the Java server and shows what comes back. It uses no outside libraries, fonts or websites, so it works offline.

### 🧭 Workbench

Turn the wheel to choose a shift: drag the inner ring, use the arrow keys, or type any whole number. Your message is encrypted (or decrypted) as you type.

- **Letter by letter** shows each letter above the letter it becomes. Point at one and its pair lights up on the wheel.
- **Key for this shift** shows the whole alphabet at once, with the letters in your message highlighted.
- **Swap** moves the result into the message box and flips between encrypt and decrypt, so you can check that decrypting gives back the original.

### 🕵️ Code breaker

Paste a message with an unknown shift. The Java engine tries all 26 shifts and scores each one by how closely its letters match normal English.

<p align="center">
  <img src="docs/images/screenshot-code-breaker.png" alt="The code breaker: an intercepted message, the most likely key (shift VII) with the decoded text from Caesar's Gallic War, and a bar chart of letter frequencies lining up with the profile of typical English." width="100%">
</p>

- **Most likely key** shows the best shift, the decoded message and how sure the engine is.
- **Letter frequencies** charts how often each letter appears. When the gold bars line up with the crimson English profile, you have found the key.
- **Every shift, most likely first** ranks all 26 readings. Pick any of them to see how it compares.

### 🏆 Challenge

Decode intercepted Roman messages against the clock. Turn the wheel until the message makes sense, then check your answer.

<p align="center">
  <img src="docs/images/screenshot-challenge.png" alt="The challenge on a computer: the message 'I came, I saw, I conquered.' decoded at shift XVII, earning 141 points and three laurel wreaths." width="70%">
  &nbsp;
  <img src="docs/images/screenshot-mobile.png" alt="The challenge on a phone: the scoreboard, the intercepted message and your reading sit above the cipher wheel." width="22%">
</p>

<details>
<summary>🧮 <b>How points are scored</b></summary>

<br>

| | Points |
|:--|--:|
| Decoding a message | 100 |
| Speed bonus | up to 50, for an answer within 10 seconds, then 1 less for each extra second |
| Hint | −25 |
| Each wrong guess | −10 |
| Showing the answer | No points, and your streak starts again |

Every decoded message earns at least 10 points before the speed bonus. 120 points or more earns three laurels, 80 or more earns two, and anything less earns one. Your best score is remembered in your browser.

The hint gives you a *crib*, the code breaker's word for a known piece of the message: the letter the message starts with.

</details>

## 🔄 How it works

Every letter moves a fixed number of places along the alphabet. Letters at the end wrap back around to the start. With Caesar's favourite shift of **3**:

| Plain letter   | A | B | C | D | E | F | … | W | X | Y | Z |
|:---------------|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| **Encrypted**  | D | E | F | G | H | I | … | Z | A | B | C |

So `Hello, World!` becomes `Khoor, Zruog!`. To decrypt, shift back by the same amount. That's exactly what the logo and the wheel show: two alphabet rings, with the inner one turned three places so that **A** sits above **D**.

> [!TIP]
> **Did you know?** A shift of 13 is called **ROT13**. The alphabet has 26 letters, so encrypting twice with ROT13 gives you back the original text.

<details>
<summary>🧮 <b>The maths, for the curious</b></summary>

<br>

Number the letters A = 0, B = 1, … Z = 25. Then for a shift *s*:

```text
encrypted letter = (letter + s) mod 26
decrypted letter = (letter − s) mod 26
```

The `mod 26` is what makes `Z` wrap around to `A`.

**Cracking a message** uses the fact that some letters are far more common than others: in English, about 13% of letters are `E` but only 0.07% are `Z`. For each of the 26 shifts, the code breaker counts the letters in the decrypted text and measures how far those counts are from what English would give (a [chi-squared test](https://en.wikipedia.org/wiki/Chi-squared_test)). The shift with the smallest score is the most likely key. This works best with a dozen letters or more.

</details>

## 🚀 Getting started

There are two ways to run the project. Docker is the quickest, because you don't need Java or Maven.

### 🐳 With Docker

You need [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

```bash
git clone https://github.com/brianlukonsolo/CaesarShiftCipher_v1.0.0_2019.git
cd CaesarShiftCipher_v1.0.0_2019
docker compose up -d
```

Then open **http://localhost:8080** in your browser. The first start takes a minute or two, because Docker builds the app and runs the tests first.

| To do this | Run |
|:-----------|:----|
| 🛑 Stop the app | `docker compose down` |
| 🔁 Rebuild after changing the code | `docker compose up -d --build` |
| 💻 Use the command-line program instead | `docker run --rm -it caesar-shift-cipher:1.2.0 --cli` |
| 🔌 Use a different port, such as 9090 | change `"8080:8080"` to `"9090:8080"` in `docker-compose.yml` |

> [!NOTE]
> The container runs as an ordinary user, with a read-only file system and no extra privileges. Docker checks `/api/health` every 30 seconds and shows the result in `docker ps`.

### ☕ With Java

| Tool | Version |
|:-----|:--------|
| ☕ Java (JDK) | 27 or newer |
| 📦 Maven | 3.9 or newer, or the copy built into IntelliJ IDEA |

```bash
git clone https://github.com/brianlukonsolo/CaesarShiftCipher_v1.0.0_2019.git
cd CaesarShiftCipher_v1.0.0_2019
mvn package
```

This compiles the code, runs the tests, and creates `target/caesar-shift-cipher.jar`. Then start whichever version you want:

| Version | Command |
|:--------|:--------|
| 🖥️ Browser app, at http://localhost:8080 | `java -jar target/caesar-shift-cipher.jar --web` |
| 💻 Command-line program | `java -jar target/caesar-shift-cipher.jar` |

The browser app listens on port `8080` and only accepts connections from your own computer. To change that, set the `PORT` and `HOST` environment variables before starting it.

> [!NOTE]
> **Using IntelliJ IDEA?** Open the folder as a project, set the project SDK to Java 27 or newer (**File → Project Structure → Project**), then run `Application`. Add `--web` under **Run → Edit Configurations → Program arguments** for the browser app.

## 💻 The command-line program

The program asks you three questions, then shows the result:

1. 🔀 **Choose a mode**: `1` to encrypt, `2` to decrypt, or `q` (or just Enter) to quit
2. ✍️ **Type your message**
3. 🔢 **Type the shift amount**, a whole number such as `3`

After each result you go back to step 1, so you can keep going until you quit.

```text
>>> Choose a mode:
      [1] Encrypt a message
      [2] Decrypt a message
      [q] Quit (or just press Enter)
    > 1
>>> Type the message to encrypt, then press Enter:
    > Veni, vidi, vici!
>>> Type the shift amount as a whole number (Caesar used 3):
    > 3

Encryption complete.
>>> Plain text:     Veni, vidi, vici!
>>> Shift amount:   3
>>> Encrypted text: Yhql, ylgl, ylfl!
```

| Question | What you can type | If the answer isn't valid |
|:---------|:------------------|:--------------------------|
| Mode | `1`, `2`, `q`, `quit`, `exit`, or Enter | You get a hint and are asked again |
| Message | Any text | An empty message is asked for again |
| Shift | Any whole number, such as `3`, `-5` or `29` | You get a hint and are asked again |

## 🧠 Using it in your own code

The cipher lives in one small class, `CaesarCipher`:

```java
CaesarCipher cipher = new CaesarCipher();

String secret = cipher.encrypt("Attack at dawn", 3);  // "Dwwdfn dw gdzq"
String plain  = cipher.decrypt(secret, 3);            // "Attack at dawn"
```

| Shift | What it does |
|:-----:|:-------------|
| `3` | Caesar's classic shift |
| `13` | ROT13: applying it twice gives back the original |
| `-3` | Shifts backwards: the same as decrypting with `3` |
| `29` | The same as `3`, because shifts wrap around every 26 |
| `0` or `26` | Leaves the text unchanged |

To find the key of a message you didn't encrypt, use `CodeBreaker`:

```java
CodeBreaker.Analysis analysis = new CodeBreaker().analyse("Dwwdfn dw gdzq iurp wkh qruwk jdwh");

analysis.best().shift();      // 3
analysis.best().plainText();  // "Attack at dawn from the north gate"
analysis.confidence();        // STRONG
analysis.candidates();        // all 26 shifts, most likely first
```

## 🔌 The web API

The browser app talks to the Java engine through a small JSON API, which you can use too. Send fields form-encoded; every answer is JSON.

| Method | Path | Send | Get back |
|:-------|:-----|:-----|:---------|
| `GET` | `/api/health` | | `status`, `version`, `java` |
| `POST` | `/api/encrypt` | `text`, `shift` | `result`, `shift`, `effectiveShift` |
| `POST` | `/api/decrypt` | `text`, `shift` | `result`, `shift`, `effectiveShift` |
| `POST` | `/api/analyse` | `text` | `bestShift`, `confidence`, `letterCounts`, `englishPercentages`, and `candidates` with every shift's reading |
| `GET` | `/api/challenge` | `previous` (optional) | `id`, `cipherText`, `source` |
| `POST` | `/api/challenge/check` | `id`, `cipherText`, `shift` | `correct`, plus `plainText` and `source` when it is |
| `POST` | `/api/challenge/hint` | `id`, `cipherText` | `cipherLetter`, `plainLetter`: what the first letter stands for |
| `POST` | `/api/challenge/reveal` | `id`, `cipherText` | `plainText`, `source`, `shift` |

```bash
curl --data-urlencode "text=Attack at dawn" -d shift=3 http://localhost:8080/api/encrypt
# {"result":"Dwwdfn dw gdzq","shift":3,"effectiveShift":3}
```

If something is wrong with a request, the answer has a 4xx status and explains what to fix, such as `{"error":"The request is missing the \"text\" field."}`. Messages can be up to 20,000 characters long.

## 🧪 Running the tests

```bash
mvn test
```

There are **38 tests** in four groups:

| Test class | What it checks |
|:-----------|:---------------|
| `CaesarCipherTest` | Wrap-around at both ends of the alphabet, capital letters, punctuation and accents, ROT13, negative and very large shifts, and that decryption always recovers the original |
| `CodeBreakerTest` | Finding the key of English text at several shifts, the ranking of all 26 shifts, letter counting, and short or empty messages |
| `ApplicationTest` | Complete scripted sessions: encrypting, decrypting, invalid answers being asked again, and exiting cleanly when input ends |
| `WebServerTest` | Every API endpoint, error answers for bad requests, a complete challenge, serving the page and logo, and refusing to serve files outside the app |

## 📁 Project structure

```text
CaesarShiftCipher_v1.0.0_2019/
├── pom.xml                             Maven build: Java 27, JUnit 4, runnable jar
├── Dockerfile                          Builds the app and runs it in a small container
├── docker-compose.yml                  Starts the container with one command
├── README.md                           This file
├── CHANGELOG.md                        What changed in each version
├── docs/images/                        The logo and the screenshots
└── src/
    ├── main/java/com/brianlukonsolo/
    │   ├── Application.java            The command-line program, or the web server with --web
    │   ├── CaesarCipher.java           The cipher itself
    │   ├── CodeBreaker.java            Finds an unknown shift with letter-frequency analysis
    │   └── web/                        The web server and its JSON API, using only the JDK
    ├── main/resources/web/             The browser app: HTML, CSS and JavaScript
    └── test/java/com/brianlukonsolo/
        ├── ApplicationTest.java        Tests for the command-line program
        ├── CaesarCipherTest.java       Tests for the cipher
        ├── CodeBreakerTest.java        Tests for the code breaker
        └── web/WebServerTest.java      Tests for the web server and its API
```

## 🔐 Is it secure?

> [!WARNING]
> **No, and that's part of the fun.** There are only 25 useful shifts, and the code breaker finds the right one in a fraction of a second. Use this project to learn how ciphers work, or for puzzles and games, but never to protect real secrets. Real data needs modern encryption such as AES.

## 🧭 Roadmap

- [x] 🕵️ A code-breaking mode that tries every shift at once (added in 1.2.0)
- [x] 🖥️ A browser version (added in 1.2.0)
- [ ] 🔢 Shift digits as well as letters (planned since version 1.0)
- [ ] ⌨️ Pass the mode, shift and message as command-line arguments

See [CHANGELOG.md](CHANGELOG.md) for what's already been done.

## 👤 Author

**Brian Lukonsolo**. First released on 25 August 2019.

<p align="center">
  <sub>Made with ☕ and a little bit of Roman history.</sub>
</p>

## GitHub Pages

The [public project page](https://brianlukonsolo.github.io/CaesarShiftCipher_v1.0.0_2019/) is a static introduction with an interactive JavaScript cipher preview. The full Java application, API and challenges run locally as documented above. Pages publishes automatically from `main` → `/docs`; edit `docs/index.html` and `docs/site/` to update the site.
