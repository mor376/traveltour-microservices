package com.traveltour.booking.messaging.dto;

import jakarta.validation.constraints.NotBlank;

public record EmailMessage(
        @NotBlank String recipient,
        @NotBlank String subject,
        @NotBlank String body) {
}
