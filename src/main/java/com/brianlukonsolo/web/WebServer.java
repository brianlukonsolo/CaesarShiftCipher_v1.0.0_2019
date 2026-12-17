package com.brianlukonsolo.web;

import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.Random;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Runs the browser version of the Caesar Shift Cipher: the frontend files and the JSON API
 * that does the real work in Java. Uses only the HTTP server built into the JDK.
 *
 * <p>Settings come from environment variables:
 * <ul>
 *   <li>{@code PORT}: the port to listen on (default 8080)</li>
 *   <li>{@code HOST}: the address to listen on (default 127.0.0.1, so only this computer can
 *       connect; the Docker image sets 0.0.0.0)</li>
 * </ul>
 */
public final class WebServer {

    private static final String DEFAULT_HOST = "127.0.0.1";
    private static final int DEFAULT_PORT = 8080;

    private final HttpServer server;
    private final ExecutorService workers;

    private WebServer(HttpServer server, ExecutorService workers) {
        this.server = server;
        this.workers = workers;
    }

    /**
     * Starts a server in the background.
     *
     * @param host    the address to listen on
     * @param port    the port to listen on, or 0 for any free port
     * @param version the version shown by the health endpoint
     */
    public static WebServer start(String host, int port, String version) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(host, port), 0);
        // Each request gets its own virtual thread, so a slow visitor never holds up the others.
        ExecutorService workers = Executors.newVirtualThreadPerTaskExecutor();
        server.setExecutor(workers);
        server.createContext("/api/", new ApiHandler(new ChallengeBook(new Random()), version));
        server.createContext("/", new StaticFileHandler());
        server.start();
        return new WebServer(server, workers);
    }

    /** The port the server is listening on. */
    public int port() {
        return server.getAddress().getPort();
    }

    /** Stops accepting requests and shuts the server down. */
    public void stop() {
        server.stop(0);
        workers.shutdownNow();
    }

    /** Starts the server using the {@code HOST} and {@code PORT} environment variables, and keeps running. */
    public static void run(String version) throws IOException {
        String host = environment("HOST", DEFAULT_HOST);
        int port;
        try {
            port = Integer.parseInt(environment("PORT", Integer.toString(DEFAULT_PORT)));
        } catch (NumberFormatException notANumber) {
            System.err.println("PORT must be a number, such as 8080.");
            System.exit(2);
            return;
        }

        WebServer webServer;
        try {
            webServer = start(host, port, version);
        } catch (IOException cannotListen) {
            System.err.println("Could not start the web server on " + host + ":" + port + ": "
                    + cannotListen.getMessage());
            System.err.println("Another program may be using that port. Try a different PORT.");
            System.exit(1);
            return;
        }
        Runtime.getRuntime().addShutdownHook(new Thread(webServer::stop, "web-server-shutdown"));

        System.out.println("Caesar Shift Cipher " + version + " is running on Java "
                + System.getProperty("java.version") + ".");
        System.out.println("Open http://localhost:" + webServer.port() + " in your browser. Press Ctrl+C to stop.");
    }

    private static String environment(String name, String fallback) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? fallback : value.trim();
    }
}
