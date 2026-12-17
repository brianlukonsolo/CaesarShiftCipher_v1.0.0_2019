package com.brianlukonsolo.web;

import java.io.Serial;

/** A problem with a request, reported to the browser with an HTTP status and a plain explanation. */
final class ApiException extends RuntimeException {

    @Serial
    private static final long serialVersionUID = 1L;

    private final int status;

    ApiException(int status, String message) {
        super(message, null, false, false);
        this.status = status;
    }

    int status() {
        return status;
    }
}
