package com.traveltour.booking.exception;

import java.time.LocalDateTime;
import java.util.Map;

public record ApiErrorResponse(
        int status,
        String message,
        LocalDateTime timestamp,
        Map<String, String> errors) {

    public ApiErrorResponse(int status, String message) {
        this(status, message, LocalDateTime.now(), Map.of());
    }

    public ApiErrorResponse(int status, String message, Map<String, String> errors) {
        this(status, message, LocalDateTime.now(), errors);
    }
}
