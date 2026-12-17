<p align="center">
  <img src="docs/images/logo.svg" alt="Caesar Shift Cipher logo: a Roman cipher wheel turned three places, so A lines up with D. In the centre, a laurel wreath surrounds a steaming coffee cup, the numeral III, and a ribbon reading JAVA" width="240">
</p>

<h1 align="center">Caesar Shift Cipher</h1>

<p align="center">
  <em>Encrypt and decrypt messages the way Julius Caesar did, over 2,000 years ago.</em> 🏛️
</p>

<p align="center">
  <img alt="Java 17+" src="https://img.shields.io/badge/Java-17%2B-b07219?logo=openjdk&logoColor=white">
  <img alt="Built with Maven" src="https://img.shields.io/badge/build-Maven-c71a36?logo=apachemaven&logoColor=white">
  <img alt="Tested with JUnit 4" src="https://img.shields.io/badge/tests-JUnit%204-25a162?logo=junit5&logoColor=white">
  <img alt="Version 1.1.0" src="https://img.shields.io/badge/version-1.1.0-d4a24c">
</p>

<p align="center">
  <a href="#-how-it-works">How it works</a> •
  <a href="#-getting-started">Getting started</a> •
  <a href="#-usage">Usage</a> •
  <a href="#-using-it-in-your-own-code">In your code</a> •
  <a href="#-running-the-tests">Tests</a> •
  <a href="#-project-structure">Structure</a>
</p>

---

## ✨ Features

- 🔐 **Encrypts and decrypts** any text with any shift, including negative shifts and shifts bigger than 26
- 🔠 **Keeps capitals as capitals** and lowercase as lowercase
- 💬 **Leaves everything else alone**: spaces, punctuation, numbers and accented letters stay exactly as they are
- 🛟 **Hard to break by accident**: a wrong answer gets a helpful hint instead of a crash
- 🧪 **Covered by 23 automated tests**

## 🔄 How it works

Every letter moves a fixed number of places along the alphabet. Letters at the end wrap back around to the start. With Caesar's favourite shift of **3**:

| Plain letter   | A | B | C | D | E | F | … | W | X | Y | Z |
|:---------------|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| **Encrypted**  | D | E | F | G | H | I | … | Z | A | B | C |

So `Hello, World!` becomes `Khoor, Zruog!`. To decrypt, shift back by the same amount. That's exactly what the logo shows: two alphabet rings, with the inner one turned three places so that **A** sits above **D**.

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

</details>

## 🚀 Getting started

### 🧰 What you need

| Tool | Version |
|:-----|:--------|
| ☕ Java (JDK) | 17 or newer |
| 📦 Maven | 3.6.3 or newer, or the copy built into IntelliJ IDEA |

### 🔨 Build it

```bash
git clone https://github.com/brianlukonsolo/CaesarShiftCipher_v1.0.0_2019.git
cd CaesarShiftCipher_v1.0.0_2019
mvn package
```

This compiles the code, runs the tests, and creates `target/caesar-shift-cipher.jar`.

### ▶️ Run it

```bash
java -jar target/caesar-shift-cipher.jar
```

> [!NOTE]
> **Using IntelliJ IDEA?** Open the folder as a project, set the project SDK to Java 17 or newer (**File → Project Structure → Project**), then run `Application`.

## 🎮 Usage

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

## 🧪 Running the tests

```bash
mvn test
```

There are **23 tests** in two groups:

| Test class | What it checks |
|:-----------|:---------------|
| `CaesarCipherTest` | Wrap-around at both ends of the alphabet, capital letters, punctuation and accents, ROT13, negative and very large shifts, and that decryption always recovers the original |
| `ApplicationTest` | Complete scripted sessions: encrypting, decrypting, invalid answers being asked again, and exiting cleanly when input ends |

## 📁 Project structure

```text
CaesarShiftCipher_v1.0.0_2019/
├── pom.xml                         Maven build: Java 17, JUnit 4, runnable jar
├── README.md                       This file
├── CHANGELOG.md                    What changed in each version
├── docs/
│   └── images/
│       └── logo.svg                The cipher-wheel logo
└── src/
    ├── main/java/com/brianlukonsolo/
    │   ├── Application.java        The interactive command-line program
    │   └── CaesarCipher.java       The cipher itself
    └── test/java/com/brianlukonsolo/
        ├── ApplicationTest.java    Tests for the command-line program
        └── CaesarCipherTest.java   Tests for the cipher
```

## 🔐 Is it secure?

> [!WARNING]
> **No, and that's part of the fun.** There are only 25 useful shifts, so anyone can try them all in seconds. Use this project to learn how ciphers work, or for puzzles and games, but never to protect real secrets. Real data needs modern encryption such as AES.

## 🧭 Roadmap

- [ ] 🔢 Shift digits as well as letters (planned since version 1.0)
- [ ] 🕵️ A code-breaking mode that shows all 25 possible decryptions at once
- [ ] ⌨️ Pass the mode, shift and message as command-line arguments

See [CHANGELOG.md](CHANGELOG.md) for what's already been done.

## 👤 Author

**Brian Lukonsolo**. First released on 25 August 2019.

<p align="center">
  <sub>Made with ☕ and a little bit of Roman history.</sub>
</p>
