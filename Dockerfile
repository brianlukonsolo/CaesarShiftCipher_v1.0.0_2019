# Caesar Shift Cipher: the browser app in a container.
#
#   docker build -t caesar-shift-cipher:1.2.0 .
#   docker run --rm -p 8080:8080 caesar-shift-cipher:1.2.0       # then open http://localhost:8080
#   docker run --rm -it caesar-shift-cipher:1.2.0 --cli          # the command-line program instead

# ---------- Build: compile, test and package the jar with Maven ----------
FROM maven:3.10-eclipse-temurin-27 AS build
WORKDIR /build

# Download the plugins and libraries first, so this layer is reused until pom.xml changes.
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
COPY docs/images/logo.svg ./docs/images/logo.svg
RUN mvn -B package

# ---------- Run: a small Java runtime holding only the jar ----------
FROM eclipse-temurin:27-jre-alpine

LABEL org.opencontainers.image.title="Caesar Shift Cipher" \
      org.opencontainers.image.description="The classic Caesar shift cipher, with a command-line program and a browser app." \
      org.opencontainers.image.version="1.2.0" \
      org.opencontainers.image.authors="Brian Lukonsolo" \
      org.opencontainers.image.source="https://github.com/brianlukonsolo/CaesarShiftCipher_v1.0.0_2019"

RUN addgroup -S caesar && adduser -S -G caesar -h /app caesar
WORKDIR /app
COPY --from=build /build/target/caesar-shift-cipher.jar app.jar

# Run as an ordinary user, never as root.
USER caesar

# Listen on every interface inside the container; Docker decides what is published outside it.
ENV HOST=0.0.0.0 \
    PORT=8080
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/api/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
CMD ["--web"]
